import { Hono } from "hono";
import { Env } from "../types";
import { requireWorkspace } from "../middleware/auth";

export const activityRouter = new Hono<{ Bindings: Env }>();
activityRouter.use("/*", requireWorkspace);

activityRouter.get("/", async (c) => {
  const auth = c.get("auth");
  const db = c.env.DB;
  const workspaceId = auth.workspaceId!;

  const logs = await db.prepare(`
    SELECT al.*, u.name as user_name
    FROM activity_logs al
    JOIN users u ON u.id = al.user_id
    WHERE al.workspace_id = ?
    ORDER BY al.created_at DESC
    LIMIT 50
  `).bind(workspaceId).all();

  const result = (logs.results as any[]).map((l) => ({
    ...l,
    message: l.action + (l.entity_name ? `: ${l.entity_name}` : ""),
    time: timeSince(new Date(l.created_at)),
  }));

  return c.json({ success: true, data: result });
});

function timeSince(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 172800) return "Yesterday";
  return `${Math.floor(seconds / 86400)} days ago`;
}
