# ExpiryGuard

A medicine expiry and distributor-return tracker for small pharmacies, built with the MERN stack.

> Submitted for the Software Developer Intern assessment at Frigga Cloud.

## The problem

A pharmacy buys stock from distributors, and each distributor accepts returns only up to a set number of days before a medicine expires. If staff miss that window, the shop absorbs the loss. ExpiryGuard shows **what must be returned, by when, and how much money is at risk.**

**Intended user:** a pharmacy owner or staff member managing stock.

## Features

- Add, edit and delete **distributors**, each with a return window (days before expiry)
- Add, edit and delete **medicine batches** (medicine, batch number, distributor, expiry, quantity, unit cost)
- **Dashboard** with a count and rupee value for each status, plus a list of batches to return now
- **Search** batches by medicine or batch number, and **filter** by status
- **Return stock fully or in part:** return some units now and the rest later; the batch becomes "Returned" once every unit is back
- Input validation and clear error messages on both the server and the screens

### Workflow

1. Add a distributor and its return window.
2. Add medicine batches supplied by that distributor.
3. Check the dashboard for urgent batches.
4. Return the stock, then mark the batch as returned.

### Status rules

The last return date is **expiry date minus the distributor's return window**. The first matching rule applies:

| Status | When |
|---|---|
| Returned | Marked as returned |
| Expired | Expiry date has passed |
| Window missed | Last return date has passed |
| Return now | 0 to 15 days left to return |
| Upcoming | 16 to 45 days left to return |
| Safe | More than 45 days left |

The 15-day and 45-day limits are my own choice and are constants in `server/src/services/batchStatus.js`. Statuses are calculated on request and never stored, because they change as days pass.

**Money at risk** is the units still in the shop multiplied by the unit cost. Units already returned no longer count.

## Technologies

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas), Mongoose |
| Backend | Node.js, Express 5 |
| Frontend | React, React Router, Vite |
| Testing | Node's built-in test runner |

## Architecture

```
React (Vite)  ->  Express routes  ->  controllers  ->  services  ->  Mongoose  ->  MongoDB
```

```
expiryguard/
  server/
    src/
      config/        database connection
      models/        Distributor, Batch
      routes/        URL to controller mapping
      controllers/   request handling and input checks
      services/      business rules (batchStatus.js, batchService.js)
      middleware/    error handling
      utils/         dates, errors, regex helper
      app.js         Express app (no server start, so it can be tested)
      server.js      starts the server
    tests/unit/      tests for the return-date rules
  client/
    src/
      api/           the only file that calls fetch
      hooks/         useFetch (loading and error handling)
      components/    BatchTable, Message
      pages/         Dashboard, Batches, BatchForm, Distributors
      utils/         formatting
```

Design decisions:

- A batch stores only its distributor's **ID**, so changing a return window updates every batch of that distributor.
- Business rules live in one file with no database code, so they are easy to test.
- Only whitelisted fields are accepted from the client, so a request cannot set `status` directly.
- Unique indexes are case-insensitive, so `Apex` and `apex` count as the same distributor.

## API

| Method and path | Purpose |
|---|---|
| `GET /api/health` | Server check |
| `GET, POST /api/distributors` | List or add |
| `PUT, DELETE /api/distributors/:id` | Edit or delete |
| `GET /api/batches?search=&status=` | List with search and status filter |
| `POST /api/batches` | Add a batch |
| `GET, PUT, DELETE /api/batches/:id` | Read, edit or delete |
| `PATCH /api/batches/:id/return` | Return units. Body `{ "quantity": 10 }`; leave it out to return everything left |
| `GET /api/dashboard` | Totals by status and urgent batches |

Errors return JSON like `{ "message": "..." }` with a suitable status: `400` invalid input, `404` not found, `409` conflict (duplicate, or an action that is not allowed).

### Rules enforced by the API

- Quantity must be a whole number of at least 1, unit cost cannot be negative, and expiry must be a real date
- Duplicate distributors and duplicate batches (same distributor, medicine and batch number) are rejected
- A distributor that still has batches cannot be deleted
- A return must be a whole number from 1 up to the units still in the shop
- A batch cannot be returned after its return window has closed, or once it is fully returned
- A batch's quantity cannot be edited below the units already returned
- A returned batch cannot be edited

## Setup

### Requirements

- Node.js 22 or later
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or MongoDB installed locally

### Install

```bash
git clone https://github.com/shristii-03/expiryguard.git
cd expiryguard

cd server
npm install
cd ../client
npm install
```

### Configure

Copy `server/.env.example` to `server/.env` and fill it in:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/expiryguard
```

With Atlas, add your current IP address under **Network Access**, or the connection will be refused.

## Run

Use two terminals.

```bash
# Terminal 1: backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2: frontend (http://localhost:5173)
cd client
npm run dev
```

Open http://localhost:5173. In development, Vite forwards `/api` requests to the backend.

## Tests

```bash
cd server
npm test
```

The 11 tests cover the return-date rules at their boundaries (-1, 0, 15, 16, 45 and 46 days left), the expiry-day edge case, returned batches, the dashboard totals and partial returns.

## AI development experience: Code0

<!-- TODO: write this section yourself from what you actually did. Delete any slot you did not use, and keep it honest. -->

I used the Code0 VS Code extension with GitHub Copilot as its coding agent. [FILL IN: one or two sentences on how you used it overall and what you found useful or limiting.]

## Known limitations

- No login or user accounts, and it supports one shop only
- No email or SMS reminders
- No bulk import of stock
- Automated tests cover only the return-date rules. The API and the screens were tested by hand.
- The 15-day and 45-day status limits are fixed in code, not configurable in the app
- Dates use calendar days, and the "today" used for status is taken from the server's clock

## What I would do next

- Automated API tests with an in-memory MongoDB
- Authentication and multiple shops
- Reminders for batches entering the "Return now" window
- CSV import for stock