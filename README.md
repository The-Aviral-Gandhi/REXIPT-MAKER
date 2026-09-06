# REXIPT MAKER

> From first quote to final payment.

A full-stack SaaS platform for freelancers, agencies, consultants, and small businesses to manage the complete business workflow — from lead to receipt.

---

## Architecture

```
Frontend (React + TypeScript + Tailwind CSS)
  ↓ Firebase Authentication (client-side)
  ↓ Bearer token in API requests
Backend (Hono on Cloudflare Workers)
  ↓ Firebase token verification (server-side, edge-native)
  ↓ Workspace isolation enforced per request
Database (Cloudflare D1 — SQLite at the edge)
AI (OpenAI-compatible API — server-side only, key never exposed to browser)
PDF (Client-side print/download via window.open)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide |
| Backend | Hono v4 on Cloudflare Workers |
| Database | Cloudflare D1 (SQLite) |
| Authentication | Firebase Authentication |
| AI | OpenAI-compatible API (server-side) |
| Build | Vite 8 + @tailwindcss/vite |
| Deploy | Cloudflare Pages / Workers |

---

## Features

### ✅ Implemented & Working

- **Firebase Authentication** — Email/password + Google Sign-In + Forgot Password
- **Onboarding Flow** — Multi-step workspace creation
- **Multi-tenant Workspaces** — Complete data isolation per workspace
- **Client Management** — Create, edit, delete, search with revenue stats
- **Project Management** — Create, track progress, status, budget, deadlines
- **Quotation Engine** — Server-side totals, line items, GST, discount, PDF download
- **Invoice Engine** — Draft/Sent/Paid/Overdue status, server-side calculations, PDF
- **Payment Recording** — Multiple methods (UPI, NEFT, Cash, Card), auto-updates invoice
- **Receipt Generation** — Auto-generated after payment, printable
- **AI Requirement Analyzer** — OpenAI-powered project scope analysis (server-side)
- **AI Freelancer Assistant** — Chat-based business help (pricing, proposals, communication)
- **Analytics Dashboard** — Real database-driven KPIs, revenue charts, top clients
- **Notifications** — Backend-generated, categorized, read/unread state
- **Activity Log** — Full audit trail of business actions
- **Command Palette** — ⌘K global search and navigation
- **Dark Mode** — Full dark theme with persistence
- **Responsive Design** — Mobile, tablet, desktop
- **Settings** — Business profile, invoice prefixes, GSTIN

### 📝 Demo Mode

If Firebase credentials are not configured, the app runs in **Demo Mode** — you can explore the full UI without real authentication. Data will not persist between sessions in demo mode.

---

## Requirements

- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- Cloudflare account (for D1 database and deployment)
- Firebase project (for authentication)
- OpenAI API key (optional — for AI features)

---

## Installation

```bash
# Clone and install
cd /home/user/webapp
npm install

# Create environment file
cp .dev.vars.example .dev.vars
# Edit .dev.vars with your real credentials
```

---

## Environment Variables

Create `.dev.vars` in the project root (never commit this file):

```env
# Firebase (client-side — prefixed with VITE_)
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc

# Firebase Admin (server-side token verification)
FIREBASE_PROJECT_ID=your-project-id

# AI (server-side only — never exposed to browser)
AI_API_KEY=sk-...
# AI_BASE_URL=https://api.openai.com/v1  # optional override
```

For production (Cloudflare Workers secrets):
```bash
wrangler secret put FIREBASE_PROJECT_ID
wrangler secret put AI_API_KEY
```

---

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Sign-in methods:
   - Email/Password ✅
   - Google ✅
4. Go to Project Settings → General → Your apps → Add web app
5. Copy the config values to `.dev.vars`
6. Add your domain to **Authorized domains** in Firebase Auth settings

---

## Database Setup (Cloudflare D1)

```bash
# Create production database
npx wrangler d1 create rexipt-production

# Copy the database_id from output to wrangler.jsonc

# Apply migrations (local development)
npm run db:migrate:local

# Apply migrations (production)
npm run db:migrate:prod
```

---

## Development

```bash
# Build client + server
npm run build

# Apply local migrations
npm run db:migrate:local

# Start development server
pm2 start ecosystem.config.cjs

# Or run directly (blocking)
npx wrangler pages dev dist --d1=rexipt-production --local --ip 0.0.0.0 --port 3000
```

App runs at: http://localhost:3000

---

## Production Build & Deploy

```bash
# Full build
npm run build

# Deploy to Cloudflare Pages (BYOK — your own CF account)
npm run deploy:prod
```

---

## Database Models

| Table | Description |
|---|---|
| `users` | Firebase UID as PK, upserted on login |
| `workspaces` | Business profile, numbering sequences |
| `workspace_members` | User ↔ workspace with role |
| `clients` | Client profiles with stats |
| `projects` | Projects linked to clients |
| `quotations` + `quotation_items` | Quotation engine |
| `invoices` + `invoice_items` | Invoice engine |
| `payments` | Payment records |
| `receipts` | Auto-generated after payment |
| `notifications` | User notifications |
| `activity_logs` | Full audit trail |
| `ai_analyses` | AI requirement analysis results |

---

## API Routes

| Route | Auth | Description |
|---|---|---|
| `GET /api/health` | None | Health check |
| `GET/POST /api/workspace` | Required | Workspace CRUD |
| `GET/POST/PUT/DELETE /api/clients` | Required | Client management |
| `GET/POST/PUT/DELETE /api/projects` | Required | Project management |
| `GET/POST/PUT/DELETE /api/quotations` | Required | Quotation engine |
| `GET/POST/PUT/DELETE /api/invoices` | Required | Invoice engine |
| `GET/POST /api/payments` | Required | Payment recording |
| `GET /api/payments/:id/receipt` | Required | Receipt data |
| `GET /api/analytics` | Required | Business analytics |
| `GET /api/notifications` | Required | Notifications |
| `PATCH /api/notifications/read-all` | Required | Mark all read |
| `GET /api/activity` | Required | Activity log |
| `POST /api/ai/analyze` | Required | AI requirement analysis |
| `POST /api/ai/chat` | Required | AI assistant chat |

---

## Security

- Firebase tokens verified **server-side** on every API request
- Workspace isolation enforced at every DB query (`WHERE workspace_id = ?`)
- Server recalculates all financial totals — frontend values are never trusted
- AI API key stored as Cloudflare secret — never exposed to the browser
- No secrets in git — `.dev.vars` is in `.gitignore`

---

## Deployment Status

- **Platform**: Cloudflare Pages + Workers
- **Database**: Cloudflare D1 (SQLite)
- **Status**: Ready to deploy — requires Cloudflare account with D1 access
- **Local dev**: ✅ Working (`npm run build && pm2 start ecosystem.config.cjs`)

---

## Remaining Configuration Required

To run in production you must:
1. Create Firebase project and add credentials
2. Create Cloudflare D1 database (`npx wrangler d1 create rexipt-production`)
3. Update `wrangler.jsonc` with your real `database_id`
4. Run migrations against production (`npm run db:migrate:prod`)
5. Add Cloudflare Worker secrets (`FIREBASE_PROJECT_ID`, `AI_API_KEY`)
6. Deploy (`npm run deploy:prod`)

---

*Last updated: 2026-09-06 · REXIPT MAKER v1.0*
