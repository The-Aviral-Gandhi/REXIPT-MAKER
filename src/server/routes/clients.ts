import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId, logActivity, createNotification } from "../utils/helpers";

export const clientsRouter = new Hono<{ Bindings: Env }>();

clientsRouter.use("/*", requireWorkspace);

// GET /api/clients
clientsRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const search = c.req.query("search") || "";

  const clients = await db.prepare(`
    SELECT 
      cl.*,
      COUNT(DISTINCT p.id) as project_count,
      COUNT(DISTINCT inv.id) as invoice_count,
      COALESCE(SUM(CASE WHEN pay.status = 'Completed' THEN pay.amount ELSE 0 END), 0) as total_revenue,
      COALESCE(SUM(CASE WHEN inv.status NOT IN ('Paid', 'Cancelled') THEN inv.balance_due ELSE 0 END), 0) as outstanding
    FROM clients cl
    LEFT JOIN projects p ON p.client_id = cl.id AND p.workspace_id = cl.workspace_id
    LEFT JOIN invoices inv ON inv.client_id = cl.id AND inv.workspace_id = cl.workspace_id
    LEFT JOIN payments pay ON pay.invoice_id = inv.id
    WHERE cl.workspace_id = ?
    ${search ? `AND (cl.name LIKE ? OR cl.email LIKE ? OR cl.contact_name LIKE ?)` : ""}
    GROUP BY cl.id
    ORDER BY cl.created_at DESC
  `).bind(
    workspaceId,
    ...(search ? [`%${search}%`, `%${search}%`, `%${search}%`] : [])
  ).all();

  const result = (clients.results as any[]).map((c) => ({
    ...c,
    initials: (c.name as string).split(" ").map((w: string) => w[0]).slice(0, 2).join("").toUpperCase(),
    contact: c.contact_name,
    projects: c.project_count,
    invoices: c.invoice_count,
    totalRevenue: c.total_revenue,
    outstanding: c.outstanding,
    lastContact: "Recently",
  }));

  return c.json({ success: true, data: result });
});

// POST /api/clients
clientsRouter.post("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { name, contactName, email, phone, address, gstin, pan, website, color, notes } = body;

  if (!name?.trim()) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Name is required" } }, 400);
  if (!email?.trim() || !/\S+@\S+\.\S+/.test(email)) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Valid email is required" } }, 400);

  const id = generateId();
  const clientColor = color || ["#4338CA", "#059669", "#7C3AED", "#D97706", "#DC2626", "#0891B2"][Math.floor(Math.random() * 6)];

  await db.prepare(`
    INSERT INTO clients (id, workspace_id, name, contact_name, email, phone, address, gstin, pan, website, color, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')
  `).bind(id, workspaceId, name.trim(), contactName?.trim() || null, email.trim(), phone?.trim() || null, address?.trim() || null, gstin?.trim() || null, pan?.trim() || null, website?.trim() || null, clientColor, notes?.trim() || null).run();

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Client created", entityType: "client", entityId: id, entityName: name.trim(), icon: "user" });
  await createNotification(db, { workspaceId, userId: auth.userId, category: "Clients", title: "New client added", body: `${name.trim()} has been added to your workspace`, icon: "👤" });

  const client = await db.prepare(`SELECT * FROM clients WHERE id = ?`).bind(id).first();
  return c.json({ success: true, data: client }, 201);
});

// GET /api/clients/:id
clientsRouter.get("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const clientId = c.req.param("id");

  const client = await db.prepare(`SELECT * FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).first();
  if (!client) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Client not found" } }, 404);

  // Get client stats
  const stats = await db.prepare(`
    SELECT 
      COUNT(DISTINCT p.id) as project_count,
      COUNT(DISTINCT inv.id) as invoice_count,
      COALESCE(SUM(CASE WHEN pay.status = 'Completed' THEN pay.amount ELSE 0 END), 0) as total_revenue,
      COALESCE(SUM(CASE WHEN inv.status NOT IN ('Paid', 'Cancelled') THEN inv.balance_due ELSE 0 END), 0) as outstanding
    FROM clients cl
    LEFT JOIN projects p ON p.client_id = cl.id
    LEFT JOIN invoices inv ON inv.client_id = cl.id
    LEFT JOIN payments pay ON pay.invoice_id = inv.id
    WHERE cl.id = ? AND cl.workspace_id = ?
  `).bind(clientId, workspaceId).first();

  return c.json({ success: true, data: { ...client, ...(stats || {}) } });
});

// PUT /api/clients/:id
clientsRouter.put("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const clientId = c.req.param("id");
  const body = await c.req.json();

  const existing = await db.prepare(`SELECT id FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).first();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Client not found" } }, 404);

  const { name, contactName, email, phone, address, gstin, pan, website, color, status, notes } = body;

  await db.prepare(`
    UPDATE clients SET
      name = COALESCE(?, name),
      contact_name = COALESCE(?, contact_name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      address = COALESCE(?, address),
      gstin = COALESCE(?, gstin),
      pan = COALESCE(?, pan),
      website = COALESCE(?, website),
      color = COALESCE(?, color),
      status = COALESCE(?, status),
      notes = COALESCE(?, notes),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND workspace_id = ?
  `).bind(name || null, contactName || null, email || null, phone || null, address || null, gstin || null, pan || null, website || null, color || null, status || null, notes || null, clientId, workspaceId).run();

  const updated = await db.prepare(`SELECT * FROM clients WHERE id = ?`).bind(clientId).first();
  return c.json({ success: true, data: updated });
});

// DELETE /api/clients/:id
clientsRouter.delete("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const clientId = c.req.param("id");

  const existing = await db.prepare(`SELECT id, name FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).first<{ id: string; name: string }>();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Client not found" } }, 404);

  await db.prepare(`DELETE FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).run();

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Client deleted", entityType: "client", entityId: clientId, entityName: existing.name, icon: "user" });

  return c.json({ success: true, data: { id: clientId } });
});
