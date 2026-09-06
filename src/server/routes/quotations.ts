import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId, calcTotals, addDays, logActivity, createNotification } from "../utils/helpers";

export const quotationsRouter = new Hono<{ Bindings: Env }>();
quotationsRouter.use("/*", requireWorkspace);

quotationsRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const search = c.req.query("search") || "";
  const status = c.req.query("status") || "";

  const quotations = await db.prepare(`
    SELECT q.*, cl.name as client_name
    FROM quotations q
    JOIN clients cl ON cl.id = q.client_id
    WHERE q.workspace_id = ?
    ${search ? `AND (cl.name LIKE ? OR q.number LIKE ? OR q.description LIKE ?)` : ""}
    ${status ? `AND q.status = ?` : ""}
    ORDER BY q.created_at DESC
  `).bind(
    workspaceId,
    ...(search ? [`%${search}%`, `%${search}%`, `%${search}%`] : []),
    ...(status ? [status] : [])
  ).all();

  // Get items for each quotation
  const result = await Promise.all((quotations.results as any[]).map(async (q) => {
    const items = await db.prepare(`SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order`).bind(q.id).all();
    return {
      ...q,
      client: q.client_name,
      clientId: q.client_id,
      id: q.number,
      number: q.number,
      items: (items.results as any[]).map((i) => ({ ...i, qty: i.quantity })),
      expiry: q.valid_until,
      created: q.created_at?.split("T")[0] || q.created_at,
      amount: q.total,
    };
  }));

  return c.json({ success: true, data: result });
});

quotationsRouter.post("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { clientId, description, items, discount, notes, terms } = body;

  if (!clientId) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Client is required" } }, 400);
  if (!description?.trim()) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Description is required" } }, 400);
  if (!items?.length) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "At least one line item is required" } }, 400);

  const clientExists = await db.prepare(`SELECT id FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).first();
  if (!clientExists) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid client" } }, 400);

  // Get workspace for number prefix and sequence
  const workspace = await db.prepare(`SELECT quotation_prefix, next_quotation_number FROM workspaces WHERE id = ?`).bind(workspaceId).first<{ quotation_prefix: string; next_quotation_number: number }>();
  if (!workspace) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Workspace not found" } }, 404);

  const number = `${workspace.quotation_prefix}-${workspace.next_quotation_number}`;

  // Calculate totals server-side
  const normalizedItems = items.map((i: any) => ({
    quantity: Number(i.qty || i.quantity || 1),
    rate: Number(i.rate || 0),
    taxPct: Number(i.taxPct || 18),
  }));
  const totals = calcTotals(normalizedItems, Number(discount || 0));

  const id = generateId();
  const validUntil = addDays(14);

  await db.prepare(`
    INSERT INTO quotations (id, workspace_id, client_id, number, description, subtotal, tax_amount, discount, total, notes, terms, valid_until, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Draft')
  `).bind(id, workspaceId, clientId, number, description.trim(), totals.subtotal, totals.taxAmount, Number(discount || 0), totals.total, notes?.trim() || null, terms?.trim() || null, validUntil).run();

  // Insert items
  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const itemId = generateId();
    const qty = Number(item.qty || item.quantity || 1);
    const rate = Number(item.rate || 0);
    const taxPct = Number(item.taxPct || 18);
    await db.prepare(`
      INSERT INTO quotation_items (id, quotation_id, description, quantity, rate, tax_pct, amount, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(itemId, id, item.description || "", qty, rate, taxPct, qty * rate, idx).run();
  }

  // Increment quotation number
  await db.prepare(`UPDATE workspaces SET next_quotation_number = next_quotation_number + 1 WHERE id = ?`).bind(workspaceId).run();

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Quotation created", entityType: "quotation", entityId: id, entityName: number, icon: "send" });

  return c.json({ success: true, data: { id: number, number, total: totals.total } }, 201);
});

quotationsRouter.get("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const number = c.req.param("id");

  const q = await db.prepare(`
    SELECT q.*, cl.name as client_name, cl.email as client_email, cl.phone as client_phone, cl.gstin as client_gstin
    FROM quotations q JOIN clients cl ON cl.id = q.client_id
    WHERE q.number = ? AND q.workspace_id = ?
  `).bind(number, workspaceId).first();

  if (!q) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Quotation not found" } }, 404);

  const items = await db.prepare(`SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order`).bind((q as any).id).all();

  return c.json({
    success: true,
    data: {
      ...(q as any),
      client: (q as any).client_name,
      clientId: (q as any).client_id,
      items: (items.results as any[]).map((i) => ({ ...i, qty: i.quantity })),
    }
  });
});

quotationsRouter.put("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const number = c.req.param("id");
  const body = await c.req.json();

  const existing = await db.prepare(`SELECT id FROM quotations WHERE number = ? AND workspace_id = ?`).bind(number, workspaceId).first<{ id: string }>();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Quotation not found" } }, 404);

  const { status, description, items, discount, notes, terms } = body;

  if (items) {
    const normalizedItems = items.map((i: any) => ({
      quantity: Number(i.qty || i.quantity || 1),
      rate: Number(i.rate || 0),
      taxPct: Number(i.taxPct || 18),
    }));
    const totals = calcTotals(normalizedItems, Number(discount || 0));

    await db.prepare(`
      UPDATE quotations SET
        description = COALESCE(?, description),
        subtotal = ?, tax_amount = ?, discount = ?, total = ?,
        notes = COALESCE(?, notes),
        terms = COALESCE(?, terms),
        status = COALESCE(?, status),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(description?.trim() || null, totals.subtotal, totals.taxAmount, Number(discount || 0), totals.total, notes?.trim() || null, terms?.trim() || null, status || null, existing.id).run();

    // Replace items
    await db.prepare(`DELETE FROM quotation_items WHERE quotation_id = ?`).bind(existing.id).run();
    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      const itemId = generateId();
      const qty = Number(item.qty || item.quantity || 1);
      const rate = Number(item.rate || 0);
      const taxPct = Number(item.taxPct || 18);
      await db.prepare(`
        INSERT INTO quotation_items (id, quotation_id, description, quantity, rate, tax_pct, amount, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(itemId, existing.id, item.description || "", qty, rate, taxPct, qty * rate, idx).run();
    }
  } else if (status) {
    await db.prepare(`UPDATE quotations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).bind(status, existing.id).run();

    if (status === "Approved") {
      await createNotification(db, { workspaceId, userId: auth.userId, category: "Clients", title: "Quotation approved!", body: `${number} has been approved`, icon: "✅" });
    }
  }

  await logActivity(db, { workspaceId, userId: auth.userId, action: `Quotation ${status ? "status updated" : "edited"}`, entityType: "quotation", entityId: existing.id, entityName: number, icon: "send" });

  return c.json({ success: true, data: { id: number } });
});

quotationsRouter.delete("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const number = c.req.param("id");

  const existing = await db.prepare(`SELECT id FROM quotations WHERE number = ? AND workspace_id = ?`).bind(number, workspaceId).first<{ id: string }>();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Quotation not found" } }, 404);

  await db.prepare(`DELETE FROM quotations WHERE id = ?`).bind(existing.id).run();
  return c.json({ success: true, data: { id: number } });
});
