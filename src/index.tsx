import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "hono/cloudflare-workers";
import { clientsRouter } from "./server/routes/clients";
import { projectsRouter } from "./server/routes/projects";
import { quotationsRouter } from "./server/routes/quotations";
import { invoicesRouter } from "./server/routes/invoices";
import { paymentsRouter } from "./server/routes/payments";
import { analyticsRouter } from "./server/routes/analytics";
import { notificationsRouter } from "./server/routes/notifications";
import { activityRouter } from "./server/routes/activity";
import { aiRouter } from "./server/routes/ai";
import { workspaceRouter } from "./server/routes/workspace";
import { authMiddleware } from "./server/middleware/auth";

export type Env = {
  DB: D1Database;
  FIREBASE_PROJECT_ID: string;
  AI_API_KEY: string;
  AI_BASE_URL?: string;
};

const app = new Hono<{ Bindings: Env }>();

// CORS for API routes
app.use("/api/*", cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization"],
  allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
}));

// Health check
app.get("/api/health", (c) => {
  return c.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

// Auth-protected API routes
app.use("/api/*", authMiddleware);

// API Routes
app.route("/api/workspace", workspaceRouter);
app.route("/api/clients", clientsRouter);
app.route("/api/projects", projectsRouter);
app.route("/api/quotations", quotationsRouter);
app.route("/api/invoices", invoicesRouter);
app.route("/api/payments", paymentsRouter);
app.route("/api/analytics", analyticsRouter);
app.route("/api/notifications", notificationsRouter);
app.route("/api/activity", activityRouter);
app.route("/api/ai", aiRouter);

// Serve static client assets
app.use("/static/*", serveStatic({ root: "./" }));

// SPA fallback - serve index.html for all non-API routes
app.get("*", serveStatic({ root: "./" }));
app.get("*", (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>REXIPT MAKER — From first quote to final payment.</title>
  <meta name="description" content="Manage clients, quotations, invoices, projects and payments from one intelligent workspace." />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/static/client.css" />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/static/client.js"></script>
</body>
</html>`);
});

export default app;
