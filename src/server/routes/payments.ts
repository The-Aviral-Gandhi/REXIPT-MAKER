import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId, logActivity, createNotification } from "../utils/helpers";

export const paymentsRouter = new Hono<{ Bindings: Env }>();
paymentsRouter.use("/*", requireWorkspace);

paymentsRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;

  const payments = await db.prepare(`
    SELECT p.*, inv.number as invoice_number, inv.total as invoice_total, cl.name as client_name
    FROM payments p
    JOIN invoices inv ON inv.id = p.invoice_id
    JOIN clients cl ON cl.id = inv.client_id
    WHERE p.workspace_id = ?
    ORDER BY p.created_at DESC
  `).bind(workspaceId).all();

  const result = (payments.results as any[]).map((p) => ({
    ...p,
    invoice: p.invoice_number,
    client: p.client_name,
    date: p.payment_date,
    ref: p.reference,
  }));

  return c.json({ success: true, data: result });
});

paymentsRouter.post("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { invoiceId, amount, method, reference, notes, paymentDate } = body;

  if (!invoiceId) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invoice is required" } }, 400);
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Valid amount is required" } }, 400);

  // Find invoice by number or ID
  const invoice = await db.prepare(`
    SELECT id, number, total, amount_paid, balance_due, status
    FROM invoices 
    WHERE (id = ? OR number = ?) AND workspace_id = ?
  `).bind(invoiceId, invoiceId, workspaceId).first<{ id: string; number: string; total: number; amount_paid: number; balance_due: number; status: string }>();

  if (!invoice) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Invoice not found" } }, 404);
  if (invoice.status === "Cancelled") return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Cannot record payment for cancelled invoice" } }, 400);

  const amt = Math.round(Number(amount));
  if (amt > Math.round(invoice.balance_due)) {
    return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: `Maximum payable: ₹${Math.round(invoice.balance_due).toLocaleString("en-IN")}` } }, 400);
  }

  // Generate payment ID
  const paymentCount = await db.prepare(`SELECT COUNT(*) as cnt FROM payments WHERE workspace_id = ?`).bind(workspaceId).first<{ cnt: number }>();
  const paymentNumber = `PAY-${String((paymentCount?.cnt || 0) + 1).padStart(4, "0")}`;
  const id = generateId();
  const date = paymentDate || new Date().toISOString().split("T")[0];

  await db.prepare(`
    INSERT INTO payments (id, workspace_id, invoice_id, amount, payment_date, method, reference, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Completed')
  `).bind(id, workspaceId, invoice.id, amt, date, method || "UPI", reference?.trim() || `${method || "PAY"}-${Date.now()}`, notes?.trim() || null).run();

  // Update invoice
  const newAmountPaid = Math.round(invoice.amount_paid) + amt;
  const newBalanceDue = Math.max(0, Math.round(invoice.total) - newAmountPaid);
  const newStatus = newBalanceDue <= 0 ? "Paid" : "Partially Paid";

  await db.prepare(`
    UPDATE invoices SET
      amount_paid = ?,
      balance_due = ?,
      status = ?,
      payment_method = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(newAmountPaid, newBalanceDue, newStatus, method || "UPI", invoice.id).run();

  // Create receipt
  const receiptCount = await db.prepare(`SELECT COUNT(*) as cnt FROM receipts WHERE workspace_id = ?`).bind(workspaceId).first<{ cnt: number }>();
  const receiptNumber = `RCP-${String((receiptCount?.cnt || 0) + 1).padStart(4, "0")}`;
  const receiptId = generateId();

  await db.prepare(`
    INSERT INTO receipts (id, workspace_id, payment_id, invoice_id, number)
    VALUES (?, ?, ?, ?, ?)
  `).bind(receiptId, workspaceId, id, invoice.id, receiptNumber).run();

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Payment recorded", entityType: "payment", entityId: id, entityName: `${invoice.number} — ₹${amt.toLocaleString("en-IN")}`, icon: "payment" });
  await createNotification(db, { workspaceId, userId: auth.userId, category: "Payments", title: "Payment received", body: `₹${amt.toLocaleString("en-IN")} received for ${invoice.number}`, icon: "₹" });

  return c.json({ success: true, data: { id, paymentNumber, receiptNumber, newStatus, newBalanceDue } }, 201);
});

paymentsRouter.get("/:id/receipt", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const paymentId = c.req.param("id");

  const receipt = await db.prepare(`
    SELECT r.*, p.amount, p.payment_date, p.method, p.reference, 
           inv.number as invoice_number, inv.total as invoice_total, 
           cl.name as client_name, cl.email as client_email
    FROM receipts r
    JOIN payments p ON p.id = r.payment_id
    JOIN invoices inv ON inv.id = r.invoice_id
    JOIN clients cl ON cl.id = inv.client_id
    WHERE (r.payment_id = ? OR r.id = ?) AND r.workspace_id = ?
  `).bind(paymentId, paymentId, workspaceId).first();

  if (!receipt) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Receipt not found" } }, 404);
  return c.json({ success: true, data: receipt });
});
