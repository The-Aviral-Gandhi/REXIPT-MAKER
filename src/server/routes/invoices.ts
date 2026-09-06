import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId, calcTotals, addDays, logActivity, createNotification } from "../utils/helpers";

export const invoicesRouter = new Hono<{ Bindings: Env }>();
invoicesRouter.use("/*", requireWorkspace);

invoicesRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const search = c.req.query("search") || "";
  const status = c.req.query("status") || "";

  const invoices = await db.prepare(`
    SELECT inv.*, cl.name as client_name
    FROM invoices inv
    JOIN clients cl ON cl.id = inv.client_id
    WHERE inv.workspace_id = ?
    ${search ? `AND (cl.name LIKE ? OR inv.number LIKE ?)` : ""}
    ${status ? `AND inv.status = ?` : ""}
    ORDER BY inv.created_at DESC
  `).bind(
    workspaceId,
    ...(search ? [`%${search}%`, `%${search}%`] : []),
    ...(status ? [status] : [])
  ).all();

  const result = await Promise.all((invoices.results as any[]).map(async (inv) => {
    const items = await db.prepare(`SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order`).bind(inv.id).all();
    return {
      ...inv,
      client: inv.client_name,
      clientId: inv.client_id,
      id: inv.number,
      number: inv.number,
      items: (items.results as any[]).map((i) => ({ ...i, qty: i.quantity })),
      issued: inv.issue_date,
      due: inv.due_date,
      amount: inv.total,
    };
  }));

  return c.json({ success: true, data: result });
});

invoicesRouter.post("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { clientId, projectId, quotationId, items, discount, notes, terms, dueDate } = body;

  if (!clientId) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Client is required" } }, 400);
  if (!items?.length) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "At least one line item is required" } }, 400);

  const clientExists = await db.prepare(`SELECT id FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).first();
  if (!clientExists) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid client" } }, 400);

  const workspace = await db.prepare(`SELECT invoice_prefix, next_invoice_number FROM workspaces WHERE id = ?`).bind(workspaceId).first<{ invoice_prefix: string; next_invoice_number: number }>();
  if (!workspace) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Workspace not found" } }, 404);

  const number = `${workspace.invoice_prefix}-${workspace.next_invoice_number}`;

  const normalizedItems = items.map((i: any) => ({
    quantity: Number(i.qty || i.quantity || 1),
    rate: Number(i.rate || 0),
    taxPct: Number(i.taxPct || 18),
  }));
  const totals = calcTotals(normalizedItems, Number(discount || 0));

  const id = generateId();
  const today = new Date().toISOString().split("T")[0];
  const due = dueDate || addDays(15);

  await db.prepare(`
    INSERT INTO invoices (id, workspace_id, client_id, project_id, quotation_id, number, subtotal, tax_amount, discount, total, amount_paid, balance_due, status, issue_date, due_date, notes, terms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'Draft', ?, ?, ?, ?)
  `).bind(id, workspaceId, clientId, projectId || null, quotationId || null, number, totals.subtotal, totals.taxAmount, Number(discount || 0), totals.total, totals.total, today, due, notes?.trim() || null, terms?.trim() || null).run();

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const itemId = generateId();
    const qty = Number(item.qty || item.quantity || 1);
    const rate = Number(item.rate || 0);
    const taxPct = Number(item.taxPct || 18);
    await db.prepare(`
      INSERT INTO invoice_items (id, invoice_id, description, quantity, rate, tax_pct, amount, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(itemId, id, item.description || "", qty, rate, taxPct, qty * rate, idx).run();
  }

  await db.prepare(`UPDATE workspaces SET next_invoice_number = next_invoice_number + 1 WHERE id = ?`).bind(workspaceId).run();

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Invoice created", entityType: "invoice", entityId: id, entityName: number, icon: "send" });

  return c.json({ success: true, data: { id: number, number, total: totals.total } }, 201);
});

invoicesRouter.get("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const number = c.req.param("id");

  const inv = await db.prepare(`
    SELECT inv.*, cl.name as client_name, cl.email as client_email, cl.phone as client_phone, cl.gstin as client_gstin, cl.address as client_address
    FROM invoices inv JOIN clients cl ON cl.id = inv.client_id
    WHERE inv.number = ? AND inv.workspace_id = ?
  `).bind(number, workspaceId).first();

  if (!inv) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Invoice not found" } }, 404);

  const items = await db.prepare(`SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order`).bind((inv as any).id).all();

  return c.json({
    success: true,
    data: {
      ...(inv as any),
      client: (inv as any).client_name,
      clientId: (inv as any).client_id,
      id: number,
      issued: (inv as any).issue_date,
      due: (inv as any).due_date,
      items: (items.results as any[]).map((i) => ({ ...i, qty: i.quantity })),
    }
  });
});

invoicesRouter.put("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const number = c.req.param("id");
  const body = await c.req.json();

  const existing = await db.prepare(`SELECT id FROM invoices WHERE number = ? AND workspace_id = ?`).bind(number, workspaceId).first<{ id: string }>();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Invoice not found" } }, 404);

  const { status, items, discount, notes, terms, dueDate } = body;

  if (items) {
    const normalizedItems = items.map((i: any) => ({
      quantity: Number(i.qty || i.quantity || 1),
      rate: Number(i.rate || 0),
      taxPct: Number(i.taxPct || 18),
    }));
    const totals = calcTotals(normalizedItems, Number(discount || 0));

    await db.prepare(`
      UPDATE invoices SET
        subtotal = ?, tax_amount = ?, discount = ?, total = ?, balance_due = ?,
        notes = COALESCE(?, notes),
        terms = COALESCE(?, terms),
        due_date = COALESCE(?, due_date),
        status = COALESCE(?, status),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(totals.subtotal, totals.taxAmount, Number(discount || 0), totals.total, totals.total, notes?.trim() || null, terms?.trim() || null, dueDate || null, status || null, existing.id).run();

    await db.prepare(`DELETE FROM invoice_items WHERE invoice_id = ?`).bind(existing.id).run();
    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      const itemId = generateId();
      const qty = Number(item.qty || item.quantity || 1);
      const rate = Number(item.rate || 0);
      const taxPct = Number(item.taxPct || 18);
      await db.prepare(`INSERT INTO invoice_items (id, invoice_id, description, quantity, rate, tax_pct, amount, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(itemId, existing.id, item.description || "", qty, rate, taxPct, qty * rate, idx).run();
    }
  } else if (status) {
    await db.prepare(`UPDATE invoices SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).bind(status, existing.id).run();
    if (status === "Paid") {
      await createNotification(db, { workspaceId, userId: auth.userId, category: "Payments", title: "Invoice marked paid", body: `${number} has been marked as paid`, icon: "₹" });
    }
  }

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Invoice updated", entityType: "invoice", entityId: existing.id, entityName: number, icon: "send" });
  return c.json({ success: true, data: { id: number } });
});

invoicesRouter.delete("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const number = c.req.param("id");

  const existing = await db.prepare(`SELECT id FROM invoices WHERE number = ? AND workspace_id = ?`).bind(number, workspaceId).first<{ id: string }>();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Invoice not found" } }, 404);

  await db.prepare(`DELETE FROM invoices WHERE id = ?`).bind(existing.id).run();
  return c.json({ success: true, data: { id: number } });
});
