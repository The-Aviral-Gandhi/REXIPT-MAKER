import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId, logActivity } from "../utils/helpers";

export const projectsRouter = new Hono<{ Bindings: Env }>();
projectsRouter.use("/*", requireWorkspace);

projectsRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const search = c.req.query("search") || "";
  const status = c.req.query("status") || "";

  const projects = await db.prepare(`
    SELECT p.*, cl.name as client_name, cl.color as client_color
    FROM projects p
    JOIN clients cl ON cl.id = p.client_id
    WHERE p.workspace_id = ?
    ${search ? `AND (p.name LIKE ? OR cl.name LIKE ?)` : ""}
    ${status ? `AND p.status = ?` : ""}
    ORDER BY p.created_at DESC
  `).bind(
    workspaceId,
    ...(search ? [`%${search}%`, `%${search}%`] : []),
    ...(status ? [status] : [])
  ).all();

  const result = (projects.results as any[]).map((p) => ({
    ...p,
    client: p.client_name,
    clientId: p.client_id,
    team: [],
    outstanding: 0,
  }));

  return c.json({ success: true, data: result });
});

projectsRouter.post("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const body = await c.req.json();

  const { name, clientId, description, budget, deadline, startDate, status } = body;

  if (!name?.trim()) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Project name is required" } }, 400);
  if (!clientId) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Client is required" } }, 400);
  if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Valid budget is required" } }, 400);

  const clientExists = await db.prepare(`SELECT id FROM clients WHERE id = ? AND workspace_id = ?`).bind(clientId, workspaceId).first();
  if (!clientExists) return c.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Invalid client" } }, 400);

  const id = generateId();
  await db.prepare(`
    INSERT INTO projects (id, workspace_id, client_id, name, description, budget, status, deadline, start_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(id, workspaceId, clientId, name.trim(), description?.trim() || null, Math.round(Number(budget)), status || "On Track", deadline || null, startDate || null).run();

  await logActivity(db, { workspaceId, userId: auth.userId, action: "Project created", entityType: "project", entityId: id, entityName: name.trim(), icon: "project" });

  const project = await db.prepare(`SELECT p.*, cl.name as client_name FROM projects p JOIN clients cl ON cl.id = p.client_id WHERE p.id = ?`).bind(id).first();
  return c.json({ success: true, data: { ...project, client: (project as any)?.client_name } }, 201);
});

projectsRouter.get("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const id = c.req.param("id");

  const project = await db.prepare(`
    SELECT p.*, cl.name as client_name, cl.color as client_color, cl.email as client_email
    FROM projects p JOIN clients cl ON cl.id = p.client_id
    WHERE p.id = ? AND p.workspace_id = ?
  `).bind(id, workspaceId).first();

  if (!project) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Project not found" } }, 404);
  return c.json({ success: true, data: { ...project, client: (project as any).client_name } });
});

projectsRouter.put("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const id = c.req.param("id");
  const body = await c.req.json();

  const existing = await db.prepare(`SELECT id FROM projects WHERE id = ? AND workspace_id = ?`).bind(id, workspaceId).first();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Project not found" } }, 404);

  const { name, clientId, description, budget, spent, status, progress, deadline, startDate } = body;

  await db.prepare(`
    UPDATE projects SET
      name = COALESCE(?, name),
      client_id = COALESCE(?, client_id),
      description = COALESCE(?, description),
      budget = COALESCE(?, budget),
      spent = COALESCE(?, spent),
      status = COALESCE(?, status),
      progress = COALESCE(?, progress),
      deadline = COALESCE(?, deadline),
      start_date = COALESCE(?, start_date),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND workspace_id = ?
  `).bind(name || null, clientId || null, description || null, budget !== undefined ? Math.round(Number(budget)) : null, spent !== undefined ? Math.round(Number(spent)) : null, status || null, progress !== undefined ? Number(progress) : null, deadline || null, startDate || null, id, workspaceId).run();

  const updated = await db.prepare(`SELECT p.*, cl.name as client_name FROM projects p JOIN clients cl ON cl.id = p.client_id WHERE p.id = ?`).bind(id).first();
  return c.json({ success: true, data: { ...updated, client: (updated as any)?.client_name } });
});

projectsRouter.delete("/:id", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const id = c.req.param("id");

  const existing = await db.prepare(`SELECT id, name FROM projects WHERE id = ? AND workspace_id = ?`).bind(id, workspaceId).first<{ id: string; name: string }>();
  if (!existing) return c.json({ success: false, error: { code: "NOT_FOUND", message: "Project not found" } }, 404);

  await db.prepare(`DELETE FROM projects WHERE id = ? AND workspace_id = ?`).bind(id, workspaceId).run();
  await logActivity(db, { workspaceId, userId: auth.userId, action: "Project deleted", entityType: "project", entityId: id, entityName: existing.name, icon: "project" });

  return c.json({ success: true, data: { id } });
});
