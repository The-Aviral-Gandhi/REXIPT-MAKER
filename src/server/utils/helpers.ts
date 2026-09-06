// Shared helper utilities for server routes

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatDate(date: Date = new Date()): string {
  return date.toISOString().split("T")[0];
}

export function calcTotals(
  items: { quantity: number; rate: number; taxPct: number }[],
  discountPct: number
) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.rate, 0);
  const taxAmount = items.reduce((s, i) => s + i.quantity * i.rate * (i.taxPct / 100), 0);
  const discountAmount = subtotal * (discountPct / 100);
  const total = subtotal + taxAmount - discountAmount;
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    discountAmount: Math.round(discountAmount * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

export function addDays(n: number, from: Date = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

export function workspaceGuard(workspaceId: string | undefined) {
  if (!workspaceId) {
    throw new Error("Workspace required");
  }
  return workspaceId;
}

// Build a notification activity
export interface ActivityParams {
  workspaceId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityName?: string;
  details?: string;
  icon?: string;
}

export async function logActivity(db: D1Database, params: ActivityParams) {
  const id = generateId();
  await db.prepare(`
    INSERT INTO activity_logs (id, workspace_id, user_id, action, entity_type, entity_id, entity_name, details, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    params.workspaceId,
    params.userId,
    params.action,
    params.entityType,
    params.entityId || null,
    params.entityName || null,
    params.details || null,
    params.icon || "activity"
  ).run();
}

export async function createNotification(db: D1Database, params: {
  workspaceId: string;
  userId: string;
  category: string;
  title: string;
  body: string;
  icon?: string;
  link?: string;
}) {
  const id = generateId();
  await db.prepare(`
    INSERT INTO notifications (id, workspace_id, user_id, category, title, body, icon, link)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    params.workspaceId,
    params.userId,
    params.category,
    params.title,
    params.body,
    params.icon || "🔔",
    params.link || null
  ).run();
}
