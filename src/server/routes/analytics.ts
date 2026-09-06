import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";

export const analyticsRouter = new Hono<{ Bindings: Env }>();
analyticsRouter.use("/*", requireWorkspace);

analyticsRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;

  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split("T")[0];
  const yearStart = new Date(now.getFullYear(), 0, 1).toISOString().split("T")[0];

  // Revenue this month
  const revenueThisMonth = await db.prepare(`
    SELECT COALESCE(SUM(p.amount), 0) as total
    FROM payments p
    JOIN invoices inv ON inv.id = p.invoice_id
    WHERE p.workspace_id = ? AND p.payment_date >= ? AND p.status = 'Completed'
  `).bind(workspaceId, thisMonthStart).first<{ total: number }>();

  // Revenue last month
  const revenueLastMonth = await db.prepare(`
    SELECT COALESCE(SUM(p.amount), 0) as total
    FROM payments p
    JOIN invoices inv ON inv.id = p.invoice_id
    WHERE p.workspace_id = ? AND p.payment_date >= ? AND p.payment_date < ? AND p.status = 'Completed'
  `).bind(workspaceId, lastMonthStart, thisMonthStart).first<{ total: number }>();

  // Revenue YTD
  const revenueYTD = await db.prepare(`
    SELECT COALESCE(SUM(p.amount), 0) as total
    FROM payments p
    WHERE p.workspace_id = ? AND p.payment_date >= ? AND p.status = 'Completed'
  `).bind(workspaceId, yearStart).first<{ total: number }>();

  // Outstanding
  const outstanding = await db.prepare(`
    SELECT COALESCE(SUM(balance_due), 0) as total, COUNT(*) as cnt
    FROM invoices
    WHERE workspace_id = ? AND status NOT IN ('Paid', 'Cancelled')
  `).bind(workspaceId).first<{ total: number; cnt: number }>();

  // Overdue
  const today = now.toISOString().split("T")[0];
  const overdue = await db.prepare(`
    SELECT COALESCE(SUM(balance_due), 0) as total, COUNT(*) as cnt
    FROM invoices
    WHERE workspace_id = ? AND status NOT IN ('Paid', 'Cancelled') AND due_date < ?
  `).bind(workspaceId, today).first<{ total: number; cnt: number }>();

  // Collection rate
  const invoiceStats = await db.prepare(`
    SELECT 
      COUNT(*) as total_invoices,
      COUNT(CASE WHEN status = 'Paid' THEN 1 END) as paid_invoices,
      COALESCE(SUM(total), 0) as total_amount,
      COALESCE(SUM(amount_paid), 0) as collected_amount
    FROM invoices
    WHERE workspace_id = ?
  `).bind(workspaceId).first<{ total_invoices: number; paid_invoices: number; total_amount: number; collected_amount: number }>();

  // Quote conversion
  const quoteStats = await db.prepare(`
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'Approved' THEN 1 END) as approved
    FROM quotations
    WHERE workspace_id = ?
  `).bind(workspaceId).first<{ total: number; approved: number }>();

  // Active projects
  const activeProjects = await db.prepare(`
    SELECT COUNT(*) as cnt
    FROM projects
    WHERE workspace_id = ? AND status NOT IN ('Completed')
  `).bind(workspaceId).first<{ cnt: number }>();

  // Total clients & new this month
  const clientStats = await db.prepare(`
    SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN created_at >= ? THEN 1 END) as new_this_month
    FROM clients WHERE workspace_id = ?
  `).bind(thisMonthStart, workspaceId).first<{ total: number; new_this_month: number }>();

  // Revenue by month (last 6 months)
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = d.toISOString().split("T")[0];
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split("T")[0];
    const monthName = d.toLocaleDateString("en-US", { month: "short" });

    const rev = await db.prepare(`
      SELECT COALESCE(SUM(p.amount), 0) as revenue
      FROM payments p WHERE p.workspace_id = ? AND p.payment_date >= ? AND p.payment_date <= ? AND p.status = 'Completed'
    `).bind(workspaceId, start, end).first<{ revenue: number }>();

    months.push({ month: monthName, revenue: rev?.revenue || 0, expenses: 0, profit: rev?.revenue || 0 });
  }

  // Payment methods breakdown
  const methodsResult = await db.prepare(`
    SELECT method, COALESCE(SUM(amount), 0) as total
    FROM payments WHERE workspace_id = ? AND status = 'Completed'
    GROUP BY method ORDER BY total DESC
  `).bind(workspaceId).all();

  const methodColors: Record<string, string> = { "NEFT": "#4338CA", "UPI": "#7C3AED", "Bank Transfer": "#059669", "Cash": "#D97706", "Card": "#DC2626" };
  const paymentMethods = (methodsResult.results as any[]).map((m) => ({
    name: m.method,
    value: m.total,
    color: methodColors[m.method] || "#6B7280",
  }));

  // Top clients
  const topClientsResult = await db.prepare(`
    SELECT cl.id, cl.name, cl.color, COALESCE(SUM(p.amount), 0) as total_revenue
    FROM clients cl
    LEFT JOIN invoices inv ON inv.client_id = cl.id
    LEFT JOIN payments p ON p.invoice_id = inv.id AND p.status = 'Completed'
    WHERE cl.workspace_id = ?
    GROUP BY cl.id ORDER BY total_revenue DESC LIMIT 5
  `).bind(workspaceId).all();

  const rmLastMonth = revenueLastMonth?.total || 0;
  const rmThisMonth = revenueThisMonth?.total || 0;
  const revenueTrend = rmLastMonth > 0 ? ((rmThisMonth - rmLastMonth) / rmLastMonth) * 100 : 0;

  const totalInvoices = invoiceStats?.total_amount || 0;
  const collectionRate = totalInvoices > 0 ? ((invoiceStats?.collected_amount || 0) / totalInvoices) * 100 : 0;
  const quoteConversion = (quoteStats?.total || 0) > 0 ? ((quoteStats?.approved || 0) / (quoteStats?.total || 1)) * 100 : 0;
  const avgInvoiceValue = (invoiceStats?.total_invoices || 0) > 0 ? totalInvoices / (invoiceStats?.total_invoices || 1) : 0;

  return c.json({
    success: true,
    data: {
      revenueThisMonth: rmThisMonth,
      revenueLastMonth: rmLastMonth,
      revenueTrend: Math.round(revenueTrend * 10) / 10,
      revenueYTD: revenueYTD?.total || 0,
      outstanding: outstanding?.total || 0,
      outstandingCount: outstanding?.cnt || 0,
      overdue: overdue?.total || 0,
      overdueCount: overdue?.cnt || 0,
      collectionRate: Math.round(collectionRate),
      quoteConversion: Math.round(quoteConversion),
      avgInvoiceValue: Math.round(avgInvoiceValue),
      activeProjects: activeProjects?.cnt || 0,
      totalClients: clientStats?.total || 0,
      newClientsThisMonth: clientStats?.new_this_month || 0,
      pendingQuotations: quoteStats?.total || 0,
      revenueByMonth: months,
      paymentMethods: paymentMethods.length > 0 ? paymentMethods : [
        { name: "No data yet", value: 0, color: "#9CA3AF" }
      ],
      topClients: (topClientsResult.results as any[]).map((c) => ({
        id: c.id,
        name: c.name,
        totalRevenue: c.total_revenue,
        color: c.color || "#4338CA",
        initials: c.name.split(" ").map((w: string) => w[0]).slice(0, 2).join("").toUpperCase(),
      })),
    }
  });
});
