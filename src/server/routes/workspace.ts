import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId } from "../utils/helpers";

export const workspaceRouter = new Hono<{ Bindings: Env }>();

// Get current workspace
workspaceRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;

  // Get user's workspace
  const result = await db.prepare(`
    SELECT w.*, wm.role
    FROM workspaces w
    JOIN workspace_members wm ON wm.workspace_id = w.id
    WHERE wm.user_id = ?
    ORDER BY wm.invited_at ASC
    LIMIT 1
  `).bind(auth.userId).first();

  if (!result) {
    return c.json({ success: true, data: null });
  }

  return c.json({ success: true, data: result });
});

// Create workspace
workspaceRouter.post("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const body = await c.req.json();

  const { name, businessType, gstin, address, phone } = body;

  if (!name?.trim()) {
    return c.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Workspace name is required" } },
      400
    );
  }

  // Create slug from name
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

  const workspaceId = generateId();
  const memberId = generateId();

  // Create workspace
  await db.prepare(`
    INSERT INTO workspaces (id, name, slug, owner_id, business_type, gstin, address, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(workspaceId, name.trim(), uniqueSlug, auth.userId, businessType || "Freelancer", gstin || null, address || null, phone || null).run();

  // Add owner as member
  await db.prepare(`
    INSERT INTO workspace_members (id, workspace_id, user_id, role)
    VALUES (?, ?, ?, 'owner')
  `).bind(memberId, workspaceId, auth.userId).run();

  const workspace = await db.prepare(`SELECT * FROM workspaces WHERE id = ?`).bind(workspaceId).first();

  return c.json({ success: true, data: workspace }, 201);
});

// Update workspace
workspaceRouter.put("/", requireWorkspace, async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { name, businessType, gstin, pan, address, phone, website, defaultTaxRate, invoicePrefix, quotationPrefix } = body;

  await db.prepare(`
    UPDATE workspaces SET
      name = COALESCE(?, name),
      business_type = COALESCE(?, business_type),
      gstin = COALESCE(?, gstin),
      pan = COALESCE(?, pan),
      address = COALESCE(?, address),
      phone = COALESCE(?, phone),
      website = COALESCE(?, website),
      default_tax_rate = COALESCE(?, default_tax_rate),
      invoice_prefix = COALESCE(?, invoice_prefix),
      quotation_prefix = COALESCE(?, quotation_prefix),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    name || null,
    businessType || null,
    gstin || null,
    pan || null,
    address || null,
    phone || null,
    website || null,
    defaultTaxRate !== undefined ? defaultTaxRate : null,
    invoicePrefix || null,
    quotationPrefix || null,
    workspaceId
  ).run();

  const workspace = await db.prepare(`SELECT * FROM workspaces WHERE id = ?`).bind(workspaceId).first();
  return c.json({ success: true, data: workspace });
});

// Get workspace members
workspaceRouter.get("/members", requireWorkspace, async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;

  const members = await db.prepare(`
    SELECT wm.id, wm.role, wm.invited_at, u.id as user_id, u.email, u.name, u.avatar_url
    FROM workspace_members wm
    JOIN users u ON u.id = wm.user_id
    WHERE wm.workspace_id = ?
    ORDER BY wm.invited_at ASC
  `).bind(workspaceId).all();

  return c.json({ success: true, data: members.results });
});
