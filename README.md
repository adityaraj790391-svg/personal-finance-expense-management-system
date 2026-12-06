# SpendWise — MERN Personal Finance Manager

A responsive dark fintech dashboard for tracking income and expenses, managing budgets, recurring entries and savings goals, reviewing reports, planning monthly activity, and recording transactions in multiple currencies.

## Features

- Signup, login and logout with bcrypt password hashing and JWT authentication in an HTTP-only cookie.
- Per-account data isolation: each request is scoped to the authenticated user.
- Transaction CRUD, search, filters, categories, payment methods and dates.
- Multi-currency transactions (INR, USD, EUR, GBP, AED, CAD, AUD, SGD, JPY, CNY, CHF, NZD, HKD, KRW and ZAR).
- Exchange-rate lookup through the public Frankfurter reference-rate API; the applied rate and INR equivalent are saved with each transaction so historical reports do not shift when rates change.
- Budgets are managed in INR and compared with the INR-normalized expense total; 80% and 100% alerts are returned by the API.
- Recurring income and expense rules (daily, weekly, monthly and yearly) with due items generated on authenticated visits.
- Savings goals and contributions.
- Financial calendar showing recorded transactions and projected recurring events.
- Dashboard, monthly trends, category breakdown, reports and CSV export.
- Responsive dark premium-fintech UI with mobile navigation.
- Vercel rewrite configuration and Render deployment manifest.

## Technology

- Frontend: React 19, Vite 7, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React.
- Backend: Node.js, Express 5, Mongoose, MongoDB.
- Security: bcryptjs, JSON Web Tokens, HTTP-only cookies, Helmet, CORS.
- Reference FX rates: [Frankfurter API](https://frankfurter.dev/), no API key required.

## Requirements

- Node.js 20.19+ or 22.12+ (Vite 7 compatibility requirement).
- npm 10+ recommended.
- MongoDB Community Server running locally for development.

## 1. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/spendwise
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
COOKIE_NAME=spendwise_token
```

Generate a strong secret on macOS/Linux:

```bash
openssl rand -hex 32
```

Ensure the local MongoDB service is running before starting the API.

## 2. Configure the frontend

```bash
cd ../frontend
cp .env.example .env
```

The default value is:

```env
VITE_API_URL=http://localhost:5000/api
```

## 3. Install packages

Run from the project root in separate terminal commands:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 4. Start the app

Terminal 1:

```bash
cd backend
npm run dev
```

Terminal 2:

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. The health endpoint is http://localhost:5000/api/health.

## Main API routes

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API status |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/logout` | Logout |
| GET, POST | `/api/transactions` | List / create transactions |
| PUT, DELETE | `/api/transactions/:id` | Update / delete transaction |
| GET, POST | `/api/budgets` | List / create monthly budgets |
| PUT, DELETE | `/api/budgets/:id` | Update / delete budget |
| GET, POST | `/api/recurring` | List / create recurring rules |
| PUT, DELETE | `/api/recurring/:id` | Update / delete recurring rule |
| GET, POST | `/api/savings-goals` | List / create goals |
| POST | `/api/savings-goals/:id/contribute` | Add goal contribution |
| PUT, DELETE | `/api/savings-goals/:id` | Update / archive goal |
| GET | `/api/dashboard/summary` | Dashboard metrics |
| GET | `/api/reports/overview` | Report data |
| GET | `/api/calendar?month=YYYY-MM` | Monthly calendar events |
| GET | `/api/currency` | Supported currencies |
| GET | `/api/currency/rate?base=USD` | Latest reference rate to INR |

## Multi-currency behavior

Transactions are stored with their entered amount and currency, the `exchangeRateToINR` snapshot, and an `amountINR` normalized value. The dashboard, budgets, analytics and reports use the normalized INR value. The transaction list and calendar show the original currency and, where relevant, its INR equivalent. A reference rate is retrieved when a currency is selected; the rate date is shown in the transaction form. Reference rates are not bank/card settlement rates and may differ from a rate applied by a payment provider.

Budgets and savings goals are denominated in INR. This keeps reporting consistent while transactions can be recorded in several currencies.

## Recurring transactions

Due recurring transactions are generated when the owner opens the dashboard or recurring page; there is no background worker in this starter. For a production application, configure a scheduled worker/cron job and make the occurrence-generation process idempotent.

## Deploying to Vercel + Render

1. Push the repository to GitHub.
2. Create a Render Web Service from the repository root using the included `render.yaml` blueprint (it sets `rootDir: backend`). Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` and `NODE_ENV=production`.
3. Deploy `frontend` to Vercel. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`.
4. Set Render `CLIENT_URL` to the exact Vercel origin, e.g. `https://your-spendwise.vercel.app` (no trailing slash).
5. Both services must use HTTPS in production for secure cross-site cookies.

**Important database deployment note:** Local MongoDB is appropriate for development on your Mac. A Render-hosted backend cannot connect to `mongodb://127.0.0.1:27017` on your laptop. For a live deployment, set Render's `MONGODB_URI` to a reachable hosted MongoDB instance (for example MongoDB Atlas), or another securely network-accessible MongoDB deployment. Keep the local URI in your local `.env` and do not expose database credentials.

## Validation and limitations

- Backend validates key fields and scopes database reads/writes by the signed-in user.
- Authentication uses an HTTP-only JWT cookie. Use HTTPS in production and keep the CORS origin exact.
- Recurring entries are visit-triggered, not continuously scheduled.
- The project does not connect to banks, initiate payments, or provide regulated financial advice.
- Keep your `.env` files private; `.gitignore` excludes them.

## GitHub

The `.gitignore` excludes `node_modules`, build output and `.env` files. Commit the source, `README.md`, manifests and `.env.example` files only.
