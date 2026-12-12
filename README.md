# Personal Finance Tracker

Track income and expenses, see where the money goes, and stay within a monthly budget.

![Dashboard with sample data](docs/dashboard.png)

**Live demo:** _add your link after deploying_

## Features

- Register and log in (JWT, passwords hashed with bcrypt)
- Add and delete income and expense transactions, with categories and notes
- Filter by type, category and date range; totals, charts and list update together
- Pie chart of expenses by category and a 6-month income vs expense bar chart
- Monthly budget with a warning at 80% and when you go over
- CSV export of the filtered transactions
- Responsive layout and light/dark mode

## Tech stack

React, Vite, Tailwind CSS, Context API, Recharts · Node.js, Express, MongoDB, Mongoose, JWT

## Run it locally

You need Node.js 22 or newer and a MongoDB database (local, or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
# 1. API
cd server
npm install
cp .env.example .env    # set MONGODB_URI and JWT_SECRET
npm run dev             # http://localhost:5000

# 2. Web app (second terminal)
cd client
npm install
cp .env.example .env
npm run dev             # http://localhost:5173
```

## Tests

```bash
cd client && npm test                      # totals, filters, monthly trend
cd server && node --test test/validate.test.js   # validation, no database needed
cd server && npm test                      # everything, needs MongoDB running
```

`server/test/api.test.js` uses `TEST_MONGODB_URI` (default
`mongodb://127.0.0.1:27017/finance-tracker-test`). It **drops that database**, so
the name must end in `-test`.

## API

All routes except health, register and login need `Authorization: Bearer <token>`.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | `{ name, email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/budget` | `{ monthlyBudget }` (0 clears it) |
| GET | `/api/transactions` | List; optional `type`, `category`, `from`, `to` |
| POST | `/api/transactions` | `{ type, category, amount, date, note }` |
| DELETE | `/api/transactions/:id` | Delete one |
| GET | `/api/transactions/export` | CSV, same filters as list |

## Project structure

```
client/src/   api.js, context/, pages/, components/, utils/
server/src/   routes/ → controllers/ → services/ → models/, plus middleware/ and utils/
```

## Deploy

1. **Database:** create an Atlas cluster and a database user, and copy the connection
   string. Under Network Access, allow your backend host (free hosts often have no
   fixed IP, which means allowing `0.0.0.0/0` with a strong password).
2. **Backend (Render or Railway):** root directory `server`, build `npm install`,
   start `npm start`. Set `MONGODB_URI`, `JWT_SECRET` and `CLIENT_ORIGIN`.
3. **Frontend (Vercel):** root directory `client`, preset Vite. Set `VITE_API_URL`
   to the backend URL, without a trailing slash.
4. Put the Vercel URL in the backend's `CLIENT_ORIGIN` and redeploy it.

Never commit `.env` files.

## Design notes

- Money is stored as whole paise, so totals have no floating-point errors.
- Dates are stored as `YYYY-MM-DD`, so time zones cannot move a transaction to another day.
- Filtering and totals run in the browser for instant updates. With thousands of
  records, move to server-side pagination and aggregation.
- The token is kept in `localStorage`, which is simple but readable by any script
  on the page. An httpOnly cookie with CSRF protection is the stronger option.

## Possible next steps

Edit transactions, recurring transactions, PDF export, email reports, PWA support.
