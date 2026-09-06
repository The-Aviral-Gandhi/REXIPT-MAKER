import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";
import { generateId } from "../utils/helpers";

export const notificationsRouter = new Hono<{ Bindings: Env }>();
notificationsRouter.use("/*", requireWorkspace);

notificationsRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;

  const notifications = await db.prepare(`
    SELECT * FROM notifications
    WHERE workspace_id = ? AND user_id = ?
    ORDER BY created_at DESC
    LIMIT 50
  `).bind(workspaceId, auth.userId).all();

  const result = (notifications.results as any[]).map((n) => ({
    ...n,
    read: Boolean(n.is_read),
    time: new Date(n.created_at).toRelativeString?.() || n.created_at,
  }));

  return c.json({ success: true, data: result });
});

notificationsRouter.patch("/read-all", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;

  await db.prepare(`
    UPDATE notifications SET is_read = 1
    WHERE workspace_id = ? AND user_id = ?
  `).bind(workspaceId, auth.userId).run();

  return c.json({ success: true });
});

notificationsRouter.patch("/:id/read", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;
  const id = c.req.param("id");

  await db.prepare(`
    UPDATE notifications SET is_read = 1
    WHERE id = ? AND workspace_id = ? AND user_id = ?
  `).bind(id, workspaceId, auth.userId).run();

  return c.json({ success: true });
});
