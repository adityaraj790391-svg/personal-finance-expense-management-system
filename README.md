# SpendWise — Personal Finance & Expense Management System

SpendWise is a full-stack MERN capstone application for managing personal income, expenses, category budgets, recurring payments, savings goals, analytics, and a financial calendar. It uses INR as its accounting/base currency and supports multi-currency transaction entry and display.

## Implemented features

- Account registration, login, logout, password hashing, signed JWT authentication (HTTP-only cookie plus a session-scoped Bearer fallback for split-domain hosting), and per-account data isolation.
- Dashboard with balance, monthly cash flow, category breakdown, recent transactions, and budget alerts.
- Transaction CRUD, search, filters, dates, payment method, original transaction currency, and saved INR equivalent.
- Multi-currency support: INR, USD, EUR, GBP, AED, CAD, AUD, SGD, and JPY. Users can select a display currency in the top bar.
- Exchange rates fetched from `open.er-api.com` and cached in the backend for one hour. Transactions preserve original amount, currency, exchange rate, and INR base amount so old records do not change when rates change. A clearly marked approximate fallback is available when the provider cannot be reached.
- Monthly budgets with category spending and 80%/100% alerts. Budgets are stored in INR base currency.
- Recurring transaction rules (daily, weekly, monthly, yearly), due-item generation, and upcoming projected items on the calendar.
- Financial calendar showing recorded transactions and upcoming recurring items.
- Savings goals with contributions and progress tracking. Goal amounts are stored in INR base currency.
- Reports with monthly trend and category breakdown; CSV export from the Reports page.
- Responsive dark fintech interface.

## Technology

- Frontend: React, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React.
- Backend: Node.js, Express 5, Mongoose, MongoDB Atlas.
- Security: bcryptjs, JSON Web Tokens, HTTP-only auth cookie, Helmet, CORS.
- Deployment: Vercel (frontend) and Render (backend).

## Prerequisites

- Node.js 20.19+ or 22.12+ (current Vite requirements; use a current LTS release).
- npm.
- A MongoDB Atlas database (or local MongoDB for development).

## 1. MongoDB Atlas setup

1. Create a free MongoDB Atlas project and cluster.
2. In **Database Access**, create a database user and password.
3. In **Network Access**, add your current IP for local development. For a hosted Render service, configure Atlas network access according to your security requirements. Do not leave unrestricted network access enabled permanently unless you understand the risk.
4. Open **Connect → Drivers**, choose Node.js, and copy the connection string.
5. Replace the username, password, and cluster URL. Use `spendwise` as the database name.

Example (use your own Atlas host and credentials):

```text
mongodb+srv://USERNAME:PASSWORD@CLUSTER/spendwise?retryWrites=true&w=majority
```

URL-encode special characters in the database password.

## 2. Environment variables

Create the backend environment file:

```bash
cd backend
cp .env.example .env
```

Set these values in `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER/spendwise?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
COOKIE_NAME=spendwise_token
```

Generate a secret on macOS/Linux:

```bash
openssl rand -hex 32
```

Create frontend environment file:

```bash
cd ../frontend
cp .env.example .env
```

Local frontend setting:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files or share real database credentials/JWT secrets.

## 3. Install dependencies

Open a terminal at the project root and run:

```bash
cd backend
npm install
cd ../frontend
npm install
```

## 4. Run locally

Run the backend in terminal 1:

```bash
cd backend
npm run dev
```

Run the frontend in terminal 2:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`. The backend health endpoint is `http://localhost:5000/api/health`.

Register a new user from the app. Each account sees only its own records.

Optional: create a presentation demo account and starter records by running `cd backend && npm run seed`. Default demo credentials are `demo@spendwise.local` / `SpendWiseDemo123!`; change `DEMO_EMAIL` and `DEMO_PASSWORD` in the environment before running this on any shared or deployed database. Do not use the demo password for a public deployment.

## 5. Multi-currency behavior

INR is the accounting/base currency. For a transaction entered as a foreign currency, the backend retrieves the current exchange rate and saves:

- `amount`: original value entered by the user.
- `currency`: original currency code.
- `exchangeRateToBase`: INR value for one unit of the original currency at entry time.
- `baseAmount`: the converted INR amount used for cross-currency totals and budgets.

Changing the display currency only changes the presentation. It does not rewrite stored historical transactions. The live currency provider is an external service; fallback estimates are used only when it is unavailable and are marked in the API response. This is a student project, not a payment or accounting settlement system.

Budgets and savings goals are stored in INR base currency. For budget setup, enter the budget limit in INR. Transaction records can be entered in any supported currency.

## 6. Deployment

### Backend — Render

1. Push this project to a GitHub repository.
2. In Render, create a **New Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Build command: `npm install`.
5. Start command: `npm start`.
6. Add environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your Atlas connection string>`
   - `JWT_SECRET=<strong unique secret>`
   - `CLIENT_URL=https://<your-vercel-project>.vercel.app`
   - `COOKIE_NAME=spendwise_token`
   - `PORT=10000` (Render also injects `PORT`; the application reads it.)
7. Deploy and test `https://<your-render-service>.onrender.com/api/health`.

An example Render Blueprint file is included at `backend/render.yaml`. You can use it as a starting point; set secrets and the exact frontend URL in the Render dashboard.

### Frontend — Vercel

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Add `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
7. Deploy. The included `frontend/vercel.json` supports client-side route refreshes.
8. Update Render's `CLIENT_URL` to the exact Vercel production URL and redeploy/restart the backend.

The backend uses credentialed CORS and secure cookies in production. The frontend also keeps the returned access token in `sessionStorage` and sends it as a Bearer token; this is a session-scoped fallback for browsers that restrict third-party cookies across the Vercel and Render domains. For a production-grade public app, use custom domains under the same registrable domain and review the session/token strategy with a security specialist.

## API overview

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/health` | API health | No |
| GET | `/api/currencies/rates` | Supported currencies and rates | No |
| POST | `/api/auth/register` | Register | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/me` | Current user | Yes |
| PATCH | `/api/auth/preferences` | Change display currency | Yes |
| POST | `/api/auth/logout` | Logout | Yes |
| GET, POST | `/api/transactions` | List/create transactions | Yes |
| PUT, DELETE | `/api/transactions/:id` | Update/delete transaction | Yes |
| GET, POST | `/api/budgets` | List/create monthly budgets | Yes |
| PUT, DELETE | `/api/budgets/:id` | Update/delete budget | Yes |
| GET, POST | `/api/recurring` | List/create recurring rules | Yes |
| PUT, DELETE | `/api/recurring/:id` | Update/delete recurring rule | Yes |
| GET, POST | `/api/savings-goals` | List/create savings goals | Yes |
| POST | `/api/savings-goals/:id/contribute` | Add a contribution | Yes |
| PUT, DELETE | `/api/savings-goals/:id` | Update/delete savings goal | Yes |
| GET | `/api/dashboard/summary` | Dashboard metrics | Yes |
| GET | `/api/reports/overview` | Report data | Yes |
| GET | `/api/calendar?month=YYYY-MM` | Calendar events | Yes |

## Data model summary

- `User`: name, email, password hash, preferred display currency.
- `Transaction`: user, type, original amount/currency, saved INR amount and exchange rate, category, date, payment method.
- `Budget`: user, category, monthly limit (INR), month.
- `RecurringTransaction`: user, amount/currency, saved INR equivalent, frequency, next run date, active state.
- `SavingsGoal`: user, name, target/current amounts (INR), deadline, archive state.

## Important project notes

- Recurring entries are generated when an authenticated user visits the dashboard or recurring page; there is no always-on worker. For production, move recurrence processing into a scheduled background job.
- Financial calendar entries for future dates are projections from active recurring rules. They are not posted transactions until processed.
- The project does not connect to bank accounts, initiate payments, or provide investment/tax advice.
- The app is an educational capstone and should not be used as a regulated accounting ledger without further controls, audit trails, monitoring, and security review.

## Viva topics to understand

1. MERN architecture and React-to-Express REST communication.
2. JWT authentication, bcrypt password hashing, HTTP-only cookies, and protected routes.
3. MongoDB schemas, indexes, CRUD operations, and user-level data isolation.
4. Why original amount/currency and converted INR base amount are stored separately.
5. How calendar projections are generated from recurring rules.
6. How budget aggregation and dashboard charts use normalized INR values.
7. Environment variables, CORS, Vercel/Render deployment, and MongoDB Atlas connectivity.
