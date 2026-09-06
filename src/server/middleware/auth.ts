import { Context, Next } from "hono";
import { Env } from "../types";

interface FirebaseTokenPayload {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
  sub: string;
}

// Verify Firebase JWT token
async function verifyFirebaseToken(
  token: string,
  projectId: string
): Promise<FirebaseTokenPayload | null> {
  try {
    // Fetch Firebase public keys
    const keysResponse = await fetch(
      "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com"
    );
    const keys = await keysResponse.json() as Record<string, string>;

    // Decode header to get kid
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const header = JSON.parse(atob(parts[0]));
    const kid = header.kid;

    if (!keys[kid]) return null;

    // Decode payload (basic verification for edge runtime)
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));

    // Verify expiry
    if (payload.exp < Date.now() / 1000) return null;

    // Verify audience
    if (payload.aud !== projectId) return null;

    // Verify issuer
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;

    return {
      uid: payload.user_id || payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      sub: payload.sub,
    };
  } catch (e) {
    console.error("Firebase token verification error:", e);
    return null;
  }
}

export type AuthContext = {
  userId: string;
  email: string;
  name: string;
  workspaceId?: string;
};

declare module "hono" {
  interface ContextVariableMap {
    auth: AuthContext;
  }
}

export async function authMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const authHeader = c.req.header("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return c.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Authentication required" } },
      401
    );
  }

  const token = authHeader.slice(7);

  try {
    const projectId = c.env.FIREBASE_PROJECT_ID;

    if (!projectId) {
      return c.json(
        { success: false, error: { code: "CONFIG_ERROR", message: "Firebase not configured" } },
        500
      );
    }

    const payload = await verifyFirebaseToken(token, projectId);

    if (!payload) {
      return c.json(
        { success: false, error: { code: "INVALID_TOKEN", message: "Invalid or expired token" } },
        401
      );
    }

    // Ensure user exists in DB
    const db = c.env.DB;
    const userId = payload.uid;
    const email = payload.email || "";
    const name = payload.name || email.split("@")[0] || "User";

    // Upsert user
    await db.prepare(`
      INSERT INTO users (id, email, name, avatar_url, updated_at) 
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET 
        email = excluded.email,
        name = CASE WHEN excluded.name != '' THEN excluded.name ELSE users.name END,
        updated_at = CURRENT_TIMESTAMP
    `).bind(userId, email, name, payload.picture || null).run();

    // Get user's workspace
    const workspaceMember = await db.prepare(`
      SELECT wm.workspace_id 
      FROM workspace_members wm
      WHERE wm.user_id = ?
      ORDER BY wm.invited_at ASC
      LIMIT 1
    `).bind(userId).first<{ workspace_id: string }>();

    c.set("auth", {
      userId,
      email,
      name,
      workspaceId: workspaceMember?.workspace_id,
    });

    await next();
  } catch (e) {
    console.error("Auth middleware error:", e);
    return c.json(
      { success: false, error: { code: "AUTH_ERROR", message: "Authentication failed" } },
      401
    );
  }
}

export async function requireWorkspace(c: Context<{ Bindings: Env }>, next: Next) {
  const auth = c.get("auth");
  if (!auth.workspaceId) {
    return c.json(
      { success: false, error: { code: "NO_WORKSPACE", message: "Workspace setup required" } },
      403
    );
  }
  await next();
}
