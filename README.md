# AutoDesk ERP — Car Showroom Manager

A comprehensive car showroom ERP built with **Next.js 16 App Router**, React 19, Tailwind CSS 4, Prisma and SQLite. It is a full conversion of the original React/Vite + Express application into a single Next.js application with server components, server actions and cookie-based authentication.

## Features

- **Dashboard** — revenue, gross profit, margin, inventory and customer KPIs with sales trend and inventory mix charts.
- **Inventory** — searchable/filterable vehicle list with cost, asking price, margin, status and full CRUD.
- **Customers** — contact records, purchase counts and search with full CRUD.
- **Sales** — record deals, choose vehicle/customer/payment method, automatic vehicle status synchronisation, status workflow and deletion.
- **Expenses** — categorized operating costs, filtering, totals and CRUD.
- **Employees** — staff directory with role management, activation and safe deletion/preservation of sales history (admin only).
- **Reports** — revenue/profit trends, expense breakdown, salesperson performance, inventory status and transaction drilldowns.
- **Settings** — business profile, currency, timezone and workspace information.
- **Access control** — signed httpOnly session cookies, role-aware navigation and server-side permission checks.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Styling | Tailwind CSS 4 with custom tokens, native dialogs, responsive container-query tables |
| Database | SQLite via Prisma 6 (portable schema) |
| Auth | JOSE HS256 JWT in httpOnly cookie, bcryptjs password hashing |
| Validation | Zod schemas shared by all server actions |
| Charts | Recharts 3 |
| Icons | lucide-react |

## Getting started

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open <http://localhost:3000>.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@showroom.com` | `Admin123!` |
| Manager | `manager@showroom.com` | `Manager123!` |
| Salesperson | `sales@showroom.com` | `Sales123!` |

The seed is idempotent. If no users exist, the login page also offers a one-time admin setup flow.

## Environment

Create `.env` (see `.env.example`):

```env
DATABASE_URL="file:./showroom.db"
AUTH_SECRET="a-long-random-string"
```

## Scripts

- `npm run dev` — start the development server on `0.0.0.0:3000`
- `npm run build` — production build
- `npm run start` — start the production server
- `npm run typecheck` — TypeScript check
- `npm run db:generate` — generate Prisma client
- `npm run db:push` — sync the schema to SQLite
- `npm run db:seed` — load demo data
- `npm run db:studio` — open Prisma Studio

## Reference material

The implementation drew from the `nextjs-r1`–`nextjs-r7` reference repositories:

- **r2** — feature-first CRUD architecture, data-table and form patterns.
- **r1** — ERP screen variety and dashboard composition.
- **r3** — typed data adapters, advanced list UX and saved-view concepts.
- **r4** — auth/RBAC and backend/mock seams.
- **r6** — enterprise permissions and commerce domain patterns.
- **r5/r7** — visual and component inspiration only.

The original Express routes and Vite screens remain under `backend/` and `frontend/` for reference; the Next.js app lives in `src/`.
