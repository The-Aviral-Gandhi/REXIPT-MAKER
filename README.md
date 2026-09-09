# REXIPT MAKER

### From First Quote to Final Payment.

AI-powered business operations platform for managing the complete client-to-payment lifecycle — built for freelancers, agencies, consultants, and independent professionals who are done stitching together WhatsApp, Excel, and Word.

---

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white&style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white&style=flat-square)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white&style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white&style=flat-square)

---

## Table of contents

[Overview](#overview) · [The problem](#the-problem) · [The solution](#the-solution) · [Business lifecycle](#business-lifecycle) · [Features](#features) · [Architecture](#system-architecture) · [Tech stack](#tech-stack) · [Project structure](#project-structure) · [Installation](#installation) · [Environment variables](#environment-variables) · [Database](#database-architecture) · [API](#api-architecture) · [Security](#security) · [Roadmap](#roadmap) · [Interview notes](#technical-discussion-points) · [Contributing](#contributing) · [License](#license)

---

## Overview

REXIPT MAKER is an AI-powered business operations platform that connects the complete client-to-payment lifecycle in one workspace. Instead of managing leads in a notes app, writing quotations in Word, sending invoices by email, and tracking payments in a spreadsheet, every stage of a client engagement lives in a single connected system.

The platform is designed for the reality of how service businesses actually operate: a new client arrives, work is scoped, a price is agreed, delivery happens, money is collected, and the cycle repeats. REXIPT MAKER makes each stage flow naturally into the next, with AI analysis turning unstructured client requirements into structured business data before proposals and quotations are built.

The central differentiator is continuity. A lead becomes a client. A requirement becomes a proposal. A proposal becomes a quotation. A quotation becomes a project. A project becomes an invoice. An invoice becomes a payment. A payment becomes a receipt. Analytics close the loop. This chain is the product.

---

## The problem

Most freelancers and small service businesses manage their operations across a disconnected set of tools:

| Stage | Typical tool |
|---|---|
| Lead tracking | WhatsApp, sticky notes, memory |
| Client records | Excel spreadsheet |
| Requirement gathering | Email threads, shared docs |
| Quotation | Word or Google Docs |
| Project tracking | Trello, Notion, or nothing |
| Invoice | Another Word template |
| Payment tracking | UPI history, manual notes |
| Analytics | More spreadsheets |

The cost of fragmentation is real: work falls through the cracks, invoices get delayed, payment status is unclear, and there is no single view of business health. Switching between tools for every stage slows down client-facing work and makes scaling impossible without adding headcount.

---

## The solution

REXIPT MAKER replaces the disconnected stack with a single connected lifecycle:

```
Unstructured client requirement
              ↓
       AI understanding
              ↓
      Structured business data
              ↓
         Proposal → Quotation → Approval
              ↓
         Project → Invoice → Payment → Receipt
              ↓
           Analytics → Repeat business
```

Every stage is connected. Data created in one stage is available in the next. The platform creates continuity so that nothing needs to be entered twice and nothing falls through the gaps.

---

## Business lifecycle

The following diagram shows the complete flow. Each stage is a feature group in REXIPT MAKER.

```mermaid
flowchart TD
    A[🎯 Lead] --> B[👤 Client]
    B --> C[📝 Requirement]
    C --> D[🤖 AI Analysis]
    D --> E[📄 Proposal]
    E --> F[💰 Quotation]
    F --> G[✅ Approval]
    G --> H[📑 Contract]
    H --> I[🚧 Project]
    I --> J[🧾 Invoice]
    J --> K[💳 Payment]
    K --> L[🗒️ Receipt]
    L --> M[📊 Analytics]
    M --> N[🔁 Repeat Business]
```

The application includes an **animated interactive lifecycle visualization** on the dashboard that shows the signal traveling through each stage, with hover states revealing the input, output, and feature responsible for each stage. This visualization is the signature UI feature of REXIPT MAKER.

---

## Features

Feature status is marked accurately:

- **Implemented** — works in the current build
- **Partially implemented** — functional with known limitations
- **Planned** — on the roadmap, not yet available

---

### Dashboard

| Feature | Status |
|---|---|
| Revenue summary cards | Implemented |
| Outstanding invoice total | Implemented |
| Active client count | Implemented |
| Project status overview | Implemented |
| Recent activity feed | Implemented |
| Animated business lifecycle visualization | Implemented |
| Revenue trend chart | Implemented |
| Payment status breakdown | Implemented |

---

### Lead management

Capture and track every inbound inquiry before it becomes a formal client relationship.

| Feature | Status |
|---|---|
| Lead creation | Implemented |
| Lead status tracking | Implemented |
| Lead source tagging | Implemented |
| Conversion to client | Implemented |
| Lead pipeline view | Implemented |

---

### Client management

A full record of every client relationship including contact details, project history, and financial summary.

| Feature | Status |
|---|---|
| Client record creation | Implemented |
| Contact details | Implemented |
| Project relationship | Implemented |
| Invoice history per client | Implemented |
| Payment history per client | Implemented |
| Client financial summary | Implemented |

---

### Requirement management

Structured capture of what a client actually needs before any commercial commitment is made.

| Feature | Status |
|---|---|
| Requirement capture form | Implemented |
| Requirement linking to client | Implemented |
| AI analysis trigger | Partially implemented |
| Requirement document export | Planned |

---

### AI analysis

The platform uses AI to convert unstructured client requirement text into structured project intelligence: a defined scope, feature list, risk flags, and suggestions. This powers the proposal and quotation stages downstream.

| Feature | Status |
|---|---|
| Requirement text analysis | Partially implemented |
| Scope extraction | Partially implemented |
| Risk identification | Planned |
| Pricing suggestion | Planned |
| Proposal auto-draft | Planned |

> **Note:** AI analysis is currently integrated at the requirement stage. The AI provider used is configurable via environment variable (`AI_API_KEY`). Full end-to-end AI-to-proposal automation is on the Phase 2 roadmap.

---

### Proposal management

Build and track professional project proposals that can be shared with clients.

| Feature | Status |
|---|---|
| Proposal creation | Implemented |
| Proposal linking to client and requirement | Implemented |
| Proposal status lifecycle | Implemented |
| PDF export | Implemented |

---

### Quotation management

Itemised commercial quotations with line-item pricing, tax, discounts, and PDF generation.

| Feature | Status |
|---|---|
| Quotation creation | Implemented |
| Line items (description, quantity, rate) | Implemented |
| Tax calculation | Implemented |
| Discount | Implemented |
| Total calculation | Implemented |
| Quotation status (draft, sent, approved, rejected) | Implemented |
| PDF generation and download | Implemented |
| Client-facing PDF view | Implemented |

---

### Contract management

Formalise agreements after quotation approval.

| Feature | Status |
|---|---|
| Contract record creation | Implemented |
| Contract linking to quotation | Implemented |
| Contract status tracking | Implemented |
| Digital signature | Planned |
| Contract PDF export | Planned |

---

### Project management

Track delivery from kickoff through completion.

| Feature | Status |
|---|---|
| Project creation | Implemented |
| Project status (not started, in progress, complete) | Implemented |
| Client relationship | Implemented |
| Milestone tracking | Partially implemented |
| Task management | Planned |
| Timeline view | Planned |

---

### Invoice management

Professional invoice generation with full lifecycle tracking.

| Feature | Status |
|---|---|
| Invoice creation | Implemented |
| Line items | Implemented |
| Tax and subtotal | Implemented |
| Due date | Implemented |
| Status (draft, sent, paid, overdue) | Implemented |
| PDF generation and download | Implemented |
| Invoice linking to project | Implemented |

---

### Payment tracking

Record and monitor payments against outstanding invoices.

> **Clarification:** REXIPT MAKER currently provides **payment recording** — manually logging a payment received — not **online payment gateway processing** (Stripe, Razorpay, etc.). Gateway integration is planned for Phase 4.

| Feature | Status |
|---|---|
| Payment recording | Implemented |
| Payment method tracking | Implemented |
| Linking payment to invoice | Implemented |
| Outstanding balance calculation | Implemented |
| Payment history per client | Implemented |
| Online payment gateway | Planned |
| Automated payment reminders | Planned |

---

### Receipt generation

Issue receipts on confirmed payments.

| Feature | Status |
|---|---|
| Receipt creation | Implemented |
| Receipt linking to payment | Implemented |
| PDF generation and download | Implemented |
| Receipt number sequencing | Implemented |

---

### Analytics

Business-level visibility across the full operation.

| Feature | Status |
|---|---|
| Revenue trends | Implemented |
| Payment status distribution | Implemented |
| Invoice metrics | Implemented |
| Client activity | Implemented |
| Project performance | Partially implemented |
| Revenue forecasting | Planned |
| Client health scoring | Planned |

---

### Notifications

| Feature | Status |
|---|---|
| In-app notification centre | Implemented |
| Invoice due alerts | Partially implemented |
| Payment received alerts | Planned |
| Email notifications | Planned |

---

## System architecture

```
┌──────────────────────────────────────────────┐
│              React UI (TypeScript + Vite)     │
│     Tailwind CSS · Lucide React · Recharts    │
└────────────────────┬─────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────┐
│             Authentication layer             │
│          Firebase Auth (planned migration)   │
└────────────────────┬─────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────┐
│            Node.js + Express API             │
│         REST endpoints · Input validation    │
└───────────────┬──────────────┬───────────────┘
                │              │
                ▼              ▼
     ┌──────────────┐  ┌──────────────┐
     │  PostgreSQL  │  │  AI service  │
     │  + Prisma    │  │  (planned)   │
     └──────────────┘  └──────────────┘
```

> **Current state:** The frontend is fully functional. The backend API and PostgreSQL persistence are in active integration. Some data currently runs through local application state during the transition; this is documented per-feature above.

---

## Tech stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend framework | React 18 | Component-based UI |
| Language | TypeScript 5 | Strict mode enabled |
| Build tool | Vite | Fast HMR development |
| Styling | Tailwind CSS | Utility-first CSS |
| Charts | Recharts | Revenue and analytics charts |
| Icons | Lucide React | Consistent icon system |
| Backend | Node.js + Express | REST API server |
| Database | PostgreSQL | Primary data store (integrating) |
| ORM | Prisma | Type-safe database access |
| Authentication | Firebase Authentication | Planned full integration |
| PDF generation | Browser print / HTML-to-PDF | Quotations, invoices, receipts |
| AI | Configurable via env variable | Requirement analysis |

---

## Project structure

```
REXIPT-MAKER/
│
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── dashboard/       # Dashboard widgets and lifecycle view
│   │   ├── clients/         # Client management components
│   │   ├── invoices/        # Invoice form and list
│   │   ├── quotations/      # Quotation builder
│   │   ├── projects/        # Project tracking components
│   │   └── ui/              # Base UI primitives
│   │
│   ├── pages/               # Route-level page components
│   │   ├── Dashboard.tsx
│   │   ├── Clients.tsx
│   │   ├── Leads.tsx
│   │   ├── Requirements.tsx
│   │   ├── Proposals.tsx
│   │   ├── Quotations.tsx
│   │   ├── Projects.tsx
│   │   ├── Invoices.tsx
│   │   ├── Payments.tsx
│   │   ├── Receipts.tsx
│   │   └── Analytics.tsx
│   │
│   ├── services/            # API and external service calls
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utility functions
│   ├── data/                # Static seed data / demo data
│   ├── types/               # TypeScript type definitions
│   └── App.tsx              # Root component and routing
│
├── server/                  # Node.js + Express backend
│   ├── routes/              # API route handlers
│   ├── middleware/          # Auth, validation middleware
│   └── index.ts             # Server entry point
│
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── migrations/          # Migration files
│
├── public/                  # Static assets
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example             # Environment variable template
└── README.md
```

---

## Installation

### Prerequisites

- Node.js 20 or higher
- npm or yarn
- PostgreSQL (for full persistence)
- Firebase project (for authentication)

### Frontend setup

```bash
git clone <repository-url>
cd REXIPT-MAKER
npm install
cp .env.example .env
# Configure your .env values
npm run dev
```

The development server starts at `http://localhost:5173`.

### Backend setup

```bash
cd server
npm install
npm run dev
```

The API server starts at `http://localhost:3001`.

### Production build

```bash
npm run build
npm run preview
```

---

## Environment variables

Copy `.env.example` to `.env` and fill in the values.

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/rexipt

# Firebase (Authentication)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Backend (server-side Firebase Admin)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# API
VITE_API_URL=http://localhost:3001

# AI integration
AI_API_KEY=
AI_MODEL=
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `VITE_FIREBASE_API_KEY` | Firebase client SDK key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project identifier |
| `FIREBASE_PROJECT_ID` | Server-side Firebase Admin SDK |
| `FIREBASE_CLIENT_EMAIL` | Service account email |
| `FIREBASE_PRIVATE_KEY` | Service account private key |
| `VITE_API_URL` | Backend API base URL |
| `AI_API_KEY` | API key for the AI provider |
| `AI_MODEL` | Model identifier for AI analysis |

> Never commit real credentials. The `.env` file is in `.gitignore`.

---

## Database architecture

REXIPT MAKER uses PostgreSQL with Prisma as the ORM. The data model reflects the business lifecycle directly.

### Entity relationships

```
User
 └── Workspace
       │
       ├── Leads
       │     └── (converted to) Client
       │
       ├── Clients
       │     ├── Requirements
       │     ├── Proposals
       │     ├── Quotations
       │     │     └── QuotationItems
       │     ├── Contracts
       │     ├── Projects
       │     ├── Invoices
       │     │     └── InvoiceItems
       │     └── Payments
       │           └── Receipts
       │
       └── Analytics (derived)
```

### Core models

| Model | Purpose |
|---|---|
| `User` | Authenticated platform user |
| `Workspace` | Isolated business account |
| `Lead` | Pre-client inquiry record |
| `Client` | Active client relationship |
| `Requirement` | Scoped client need |
| `Proposal` | Commercial proposal document |
| `Quotation` | Itemised price document |
| `QuotationItem` | Line item on a quotation |
| `Contract` | Formalised agreement |
| `Project` | Active delivery unit |
| `Invoice` | Payment request |
| `InvoiceItem` | Line item on an invoice |
| `Payment` | Recorded payment |
| `Receipt` | Confirmed payment document |

### Database setup

```bash
npx prisma generate
npx prisma migrate dev --name init
```

To seed demo data:

```bash
npx prisma db seed
```

---

## API architecture

The backend exposes a REST API. All routes except authentication require a valid Firebase ID token in the `Authorization: Bearer <token>` header.

### Authentication flow

```
Client
  ↓
Firebase Authentication (Google or email/password)
  ↓
Firebase ID token (JWT)
  ↓
Backend middleware: token verification
  ↓
Application user identified
  ↓
Workspace-scoped data access
```

### Endpoint reference

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/verify` | Verify Firebase token | No |
| GET | `/api/users/me` | Current user profile | Yes |
| GET | `/api/workspaces` | User workspaces | Yes |
| GET/POST | `/api/leads` | Lead list and creation | Yes |
| GET/PUT/DELETE | `/api/leads/:id` | Lead detail operations | Yes |
| GET/POST | `/api/clients` | Client list and creation | Yes |
| GET/PUT/DELETE | `/api/clients/:id` | Client detail operations | Yes |
| GET/POST | `/api/requirements` | Requirement list and creation | Yes |
| POST | `/api/requirements/:id/analyse` | Trigger AI analysis | Yes |
| GET/POST | `/api/proposals` | Proposal list and creation | Yes |
| GET/POST | `/api/quotations` | Quotation list and creation | Yes |
| GET | `/api/quotations/:id/pdf` | Generate quotation PDF | Yes |
| GET/POST | `/api/projects` | Project list and creation | Yes |
| GET/POST | `/api/invoices` | Invoice list and creation | Yes |
| GET | `/api/invoices/:id/pdf` | Generate invoice PDF | Yes |
| GET/POST | `/api/payments` | Payment list and recording | Yes |
| POST | `/api/payments/:id/receipt` | Generate receipt | Yes |
| GET | `/api/analytics/revenue` | Revenue analytics | Yes |
| GET | `/api/analytics/clients` | Client activity analytics | Yes |
| POST | `/api/ai/analyse` | Run AI requirement analysis | Yes |

> Endpoints are documented against the planned backend integration. Mark any endpoint as unavailable in your environment if the backend is not yet running.

---

## PDF workflow

PDF documents are generated for quotations, invoices, and receipts.

```
Business data (quotation / invoice / payment)
             ↓
     HTML document template
             ↓
     Browser print-to-PDF
             ↓
     Downloaded file
```

Supported documents:

| Document | Status |
|---|---|
| Quotation PDF | Implemented |
| Invoice PDF | Implemented |
| Receipt PDF | Implemented |
| Proposal PDF | Implemented |
| Contract PDF | Planned |

---

## Security

| Concern | Implementation | Status |
|---|---|---|
| Authentication | Firebase Authentication | Partially implemented |
| Server-side token verification | Firebase Admin SDK | Planned |
| Protected routes | React route guards | Implemented |
| Environment secrets | `.env` file, never committed | Implemented |
| No hardcoded credentials | All secrets via env vars | Implemented |
| Input validation | Express validation middleware | Planned |
| SQL injection protection | Prisma ORM (parameterised queries) | Implemented (when backend active) |
| Workspace-level data isolation | Foreign key constraints + query scoping | Implemented in schema |
| HTTPS enforcement | Deployment-level | Planned |
| CORS policy | Express CORS middleware | Planned |

> Passwords are never stored in the database. Authentication is delegated entirely to Firebase, which manages credentials and identity tokens. The backend only verifies the token.

---

## Error handling

The application is built to surface useful errors rather than silently failing.

| Scenario | Behaviour |
|---|---|
| Invalid form input | Inline validation messages on submit |
| API failure | Toast notification with descriptive message |
| Authentication error | Redirect to login with reason message |
| Missing data | Meaningful empty state with call to action |
| PDF generation failure | Error toast with retry option |
| Network timeout | Error state with retry button |

---

## Roadmap

### Phase 1 — Core platform (current)

- [x] Dashboard with lifecycle visualization
- [x] Lead management
- [x] Client management
- [x] Requirement capture
- [x] Proposal builder
- [x] Quotation engine with PDF export
- [x] Project tracking
- [x] Invoice generator with PDF export
- [x] Payment recording
- [x] Receipt generation
- [x] Analytics dashboard

### Phase 2 — AI integration

- [ ] Full requirement-to-proposal AI pipeline
- [ ] Scope extraction and risk analysis
- [ ] AI-assisted pricing
- [ ] Smart business insights
- [ ] Automated follow-up suggestions

### Phase 3 — Backend and persistence

- [ ] Complete Node.js + Express API
- [ ] Full PostgreSQL + Prisma integration
- [ ] Firebase Authentication (full integration)
- [ ] Workspace multi-tenancy
- [ ] Role-based access control

### Phase 4 — Payments

- [ ] Payment gateway integration (Stripe / Razorpay)
- [ ] Online payment collection
- [ ] Automated payment reminders
- [ ] Recurring invoice scheduling

### Phase 5 — Business intelligence

- [ ] Revenue forecasting
- [ ] Client health scoring
- [ ] Payment risk prediction
- [ ] Business health recommendations
- [ ] Automated follow-up workflows

---

## Product screenshots

> Screenshots to be added from the running application.

Recommended captures:

1. Dashboard with animated lifecycle and revenue overview
2. Lead pipeline
3. Client management view
4. AI requirement analysis interface
5. Quotation builder with line items
6. Invoice with PDF preview
7. Payment recording
8. Receipt download
9. Analytics charts
10. Animated business lifecycle (desktop and mobile)

---

## Why REXIPT MAKER

### For recruiters and evaluators

REXIPT MAKER demonstrates end-to-end software engineering across the full stack:

| Concept | Where it appears |
|---|---|
| Component architecture | React pages and reusable component library |
| Type safety | TypeScript throughout frontend and backend |
| State management | React context and hooks |
| REST API design | Node.js + Express endpoint structure |
| Database modelling | Prisma schema with relational entities |
| Authentication | Firebase identity token flow |
| Authorization | Protected routes and workspace-scoped queries |
| AI integration | Requirement analysis pipeline |
| PDF generation | Document export for quotations, invoices, receipts |
| Data visualization | Recharts dashboards and analytics |
| Form handling | Validation, submission, and error states |
| Responsive UI | Desktop and mobile layouts |
| Business logic | Full lifecycle from lead to repeat business |
| Environment configuration | `.env` separation for dev and production |

### Engineering highlights

- Full-stack application with clear separation of concerns
- AI-assisted business workflow at the requirement stage
- Connected data model where every entity relates meaningfully to the others
- Automated document generation (PDF) for commercial documents
- Financial lifecycle from invoice creation through payment receipt
- Animated interactive UI visualization of the business lifecycle
- Workspace-level multi-tenancy in the data model
- Modular component architecture that scales with new features

---

## Technical discussion points

Prepared for interviews and technical reviews:

1. **Why React?** Component-based architecture maps well to the modular structure of a lifecycle platform — each stage (clients, invoices, etc.) is a contained feature area.

2. **Why TypeScript?** Business data models need to be precise. TypeScript catches mismatches between frontend expectations and API responses at compile time.

3. **Why PostgreSQL over a NoSQL database?** The data is highly relational — a payment links to an invoice, which links to a client, which links to a workspace. A relational database with foreign keys enforces that structure and prevents orphaned records.

4. **Why Prisma?** Type-safe query building with automatic migration generation and schema-as-code. Changing the data model in `schema.prisma` propagates type changes to all query sites.

5. **How does authentication work?** Firebase handles identity. On login, Firebase issues a JWT. The backend verifies that JWT using the Firebase Admin SDK before allowing access to any API route.

6. **How is authorization handled?** Every database query is scoped to the authenticated user's workspace. A user cannot retrieve data belonging to a different workspace because the query always includes `where: { workspaceId: user.workspaceId }`.

7. **How does AI integrate?** Client requirement text is sent to the configured AI provider. The model returns structured data (scope, features, risks) which is stored and made available to the proposal builder.

8. **How are PDFs generated?** Business data is rendered into an HTML template and converted to PDF using the browser print pipeline. This approach requires no server-side rendering library and works across environments.

9. **How would the system scale?** The workspace isolation pattern supports horizontal scaling — each workspace is independent. Adding read replicas for the database and a CDN for PDF delivery would handle significant growth without architectural changes.

10. **How would you prevent duplicate invoices?** Database-level unique constraint on invoice number per workspace, server-side idempotency key validation, and frontend UI that disables the submit button during submission.

11. **How would you implement payment gateway integration?** A webhook listener on the backend receives payment confirmation events from Stripe/Razorpay. The handler verifies the event signature and then creates a `Payment` record and triggers receipt generation.

12. **How would role-based access control work?** A `WorkspaceMember` model stores `role` (owner, admin, member, viewer). Middleware reads the role and applies capability checks before executing routes that mutate data.

13. **How would you handle concurrent invoice updates?** Optimistic locking with a `version` field on the invoice record. The update query includes `where: { id, version }`. If the version has changed since the client loaded the record, the update fails and the client is prompted to reload.

14. **How would you deploy this?** Frontend to a static hosting platform (Vercel / Netlify). Backend to a Node.js server (Railway / Render / EC2). Database on a managed PostgreSQL service (Supabase / RDS). Authentication remains on Firebase.

---

## Testing

Testing infrastructure is currently being expanded.

```bash
npm run test        # Run unit tests
npm run test:api    # Run API integration tests
npm run build       # Build verification
```

Planned coverage targets:

- Unit tests for utility functions and data transformations
- Integration tests for API endpoints
- Component tests for form validation and submission
- End-to-end tests for the full lifecycle flow

---

## Performance

| Technique | Status |
|---|---|
| Route-based code splitting | Implemented (Vite dynamic imports) |
| Lazy-loaded page components | Implemented |
| Memoised list renders | Partially implemented |
| Paginated API responses | Planned |
| Database query indexing | Planned (foreign key fields) |

---

## Deployment

Planned production architecture:

```
Frontend (React + Vite build)
         ↓
  Vercel / Netlify

Backend (Node.js + Express)
         ↓
  Railway / Render

Database (PostgreSQL)
         ↓
  Supabase / Amazon RDS

Authentication
         ↓
  Firebase

AI analysis
         ↓
  Configured AI provider
```

---

## 60-second overview

REXIPT MAKER is a full-stack business operations platform built for freelancers and small service businesses. It connects the complete client lifecycle — from the first lead inquiry through requirement gathering, AI-powered scope analysis, proposal and quotation generation, project delivery, invoicing, payment collection, and receipt issuance — in one connected workspace. Instead of jumping between spreadsheets, Word docs, and WhatsApp to manage a single client engagement, every stage flows into the next through a single platform. The frontend is built in React and TypeScript with Vite. The backend targets Node.js, Express, and PostgreSQL through Prisma. Authentication is handled by Firebase. AI integration powers the requirement analysis stage and will expand to proposal generation and business intelligence in later phases.

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Run the build to verify no TypeScript errors (`npm run build`)
5. Commit with a descriptive message
6. Open a pull request with a description of what changed and why

Please keep pull requests focused on a single concern. Document any new environment variables in `.env.example`.

---

## License

MIT License. See `LICENSE` for details.

---

> **REXIPT MAKER** connects the journey from the first client conversation to the final payment — and turns fragmented business operations into one intelligent workflow.
