# ExpiryGuard

A medicine expiry and distributor-return tracker for small pharmacies, built with the MERN stack.

> Submitted for the Software Developer Intern assessment at Frigga Cloud.

## The problem

A pharmacy buys stock from distributors, and each distributor accepts returns only up to a set number of days before a medicine expires. If staff miss that window, the shop absorbs the loss. ExpiryGuard shows **what must be returned, by when, and how much money is at risk.**

**Intended user:** a pharmacy owner or staff member managing stock.

## Screenshots

**Dashboard:** count and rupee value for each status, and the batches to return now.

C:\Users\LENOVO\expiryguard\server\Dashboard.png

**Batches:** search, status filter, and the Return units, Edit and Delete actions.

C:\Users\LENOVO\expiryguard\server\Batches.png

**Partial return:** after returning part of a batch, the Qty left column shows the units still in the shop (for example `25 of 40`) and the value drops to match.

"C:\Users\LENOVO\OneDrive\Pictures\Screenshots\Screenshot 2026-12-13 024600.png"

**Add batch:** validated form, with the distributor chosen from a list.

"C:\Users\LENOVO\OneDrive\Pictures\Screenshots\Screenshot 2026-12-13 024637.png"

**Distributors:** each distributor has its own return window in days.
C:\Users\LENOVO\expiryguard\server\Distributers.png
## Features

- Add, edit and delete **distributors**, each with a return window (days before expiry)
- Add, edit and delete **medicine batches** (medicine, batch number, distributor, expiry, quantity, unit cost)
- **Dashboard** with a count and rupee value for each status, plus a list of batches to return now
- **Search** batches by medicine or batch number, and **filter** by status
- **Return stock fully or in part:** enter how many units you are sending back and keep the rest to return later. The table shows units left (for example `25 of 40`), and the batch becomes "Returned" once every unit is back
- Input validation and clear error messages on both the server and the screens

### Workflow

1. Add a distributor and its return window.
2. Add medicine batches supplied by that distributor.
3. Check the dashboard for urgent batches.
4. Return the stock, all at once or in parts, and record the number of units on the Batches page. The batch becomes "Returned" when the last unit goes back.

### Status rules

The last return date is **expiry date minus the distributor's return window**. The first matching rule applies:

| Status | When |
|---|---|
| Returned | Every unit has been returned |
| Expired | Expiry date has passed |
| Window missed | Last return date has passed |
| Return now | 0 to 15 days left to return |
| Upcoming | 16 to 45 days left to return |
| Safe | More than 45 days left |

The 15-day and 45-day limits are my own choice and are constants in `server/src/services/batchStatus.js`. Statuses are calculated on request and never stored, because they change as days pass.

**Money at risk** is the units still in the shop multiplied by the unit cost. Units already returned no longer count. The dashboard headline figure adds up the value of the "Return now" and "Upcoming" batches, which is the money that can still be recovered.

### Partial returns

A batch does not have to go back in one piece. Example: a batch of 40 units at Rs 18 each.

| Step | Units returned so far | Units left | Money at risk | Status |
|---|---|---|---|---|
| Added to stock | 0 | 40 | Rs 720 | Return now |
| Return 15 units | 15 | 25 | Rs 450 | Return now (unchanged) |
| Return the last 25 units | 40 | 0 | Rs 0 | Returned |

How it works:

- Each batch stores `returnedQuantity`. The units left (`remainingQuantity`) and the money at risk are calculated from it, never stored.
- A partial return does not change the batch's status. Only when `returnedQuantity` reaches `quantity` does the batch become `returned` and `returnedAt` get set.
- The return window still applies: once it has closed (status "Window missed" or "Expired"), no more units can be returned.
- On the Batches page, click **Return units**. A box asks how many units you are returning and is pre-filled with all the units left. Accept it as it is for a full return.

## Technologies

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas), Mongoose |
| Backend | Node.js, Express 5 |
| Frontend | React, React Router, Vite |
| Testing | Node's built-in test runner |

## Architecture

```
React (Vite)  ->  Express routes  ->  controllers  ->  Mongoose models  ->  MongoDB
                                          |
                                          +-->  services (status and value calculations)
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
- Status and money-at-risk rules live in one file (`batchStatus.js`) with no database code, so they are easy to test. Return validation sits in the batch controller.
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
| `PATCH /api/batches/:id/return` | Return units. Body `{ "quantity": 10 }`; leave it out to return everything left. Responds with the updated batch |
| `GET /api/dashboard` | Totals by status and urgent batches |

Every batch the API sends back includes calculated fields: `lastReturnDate`, `daysLeftToReturn`, `remainingQuantity`, `value` and `currentStatus`.

Example partial return:

```
PATCH /api/batches/<id>/return
{ "quantity": 15 }
```

Errors return JSON like `{ "message": "..." }` with a suitable status: `400` invalid input, `404` not found, `409` conflict (duplicate, or an action that is not allowed).

### Rules enforced by the API

- Quantity must be a whole number of at least 1, unit cost cannot be negative, and expiry must be a real date
- Duplicate distributors and duplicate batches (same distributor, medicine and batch number) are rejected
- A distributor that still has batches cannot be deleted
- A return must be a whole number from 1 up to the units still in the shop
- A partial return keeps the batch active. Only returning the last unit marks it as returned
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

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Port the backend listens on | `5000` |
| `MONGO_URI` | MongoDB connection string (required) | none |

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

The 11 tests cover the return-date rules at their boundaries (-1, 0, 15, 16, 45 and 46 days left), the expiry-day edge case, returned batches, the dashboard totals, and the units-left and money-at-risk calculation for partly returned stock.

## AI development experience: Code0

I used the Code0 (CodeZero) VS Code extension with GitHub Copilot as its coding agent, in its "asks first" mode, so it could not change my files or run commands without my approval. I used it to understand and review my code, not to write it, and I made no code changes based on its answers. My first prompt failed because the Copilot CLI was not signed in; running `copilot login` in the terminal fixed it.

### 1. Understanding the status rules (`batchStatus.js`)

- **What I asked Code0:** to explain how `describeBatch` and `pickStatus` work, what status a batch gets with 15, 16, 45 and 46 days left to return for a 90-day window, and why the status is calculated and not stored.
- **How it helped:** it read the file and explained how the last return date, days left, units left and money at risk are calculated, listed the rules in priority order, and gave a table: 15 days is "Return now", 16 and 45 are "Upcoming", 46 is "Safe".
- **What I checked myself:** I ran `npm test` and all 11 tests passed, including the boundary tests for 15, 16, 45 and 46 days, so the table matched my code. Its reason for not storing the status was vague. The real reason is that a stored status would go stale overnight unless a daily job updated every batch. I also noted that the 90-day window only sets the last return date and does not change the 15-day and 45-day limits.
- **Outcome:** I could explain the status rules and why they are calculated on request. No code changed.

### 2. Reviewing the partial return code (`batchController.js`)

- **What I asked Code0:** to review `returnBatch` and `updateBatch` for edge cases, especially partial returns and editing a batch's quantity after some units were returned, to list each problem with steps to reproduce it, and not to change any code.
- **How it helped:** it read the controller, model and tests, ran a small command (which I read and approved) to see how the `Batch` model validates odd quantity values, and reported five findings.
- **What I checked myself:** I compared each finding with my code.
  - Real: editing the quantity down to the number of units already returned leaves the batch active with 0 units left, because only quantities below the returned count are rejected.
  - Real: a return and an edit (or two returns) at the same instant can leave inconsistent data, because each request reads the batch and then saves it with no atomic update. This was already in my limitations.
  - Not a bug: it said a quantity of `"4"` as a string is accepted. My React form sends every field as a string, so rejecting that would break the Add and Edit screens.
  - Minor: `true` is cast to `1` by Mongoose. No screen can send it.
  - Its description of what happens in the concurrent case was also partly inaccurate.
- **Outcome:** I added the quantity-edit case and the simultaneous-change case to the known limitations and the next steps, and left the code unchanged.

## Known limitations

- No login or user accounts, and it supports one shop only
- No email or SMS reminders
- No bulk import of stock
- Automated tests cover only the status rules and value calculations. The API (including the return endpoint) and the screens were tested by hand.
- Partial returns are stored as a running total only. There is no history of when each part was returned, and a return cannot be undone
- The number of units to return is typed into a browser prompt box, not a proper form
- A return reads the batch and then saves it, so two people returning units from the same batch at the same instant could both pass the check. The same applies to a return and an edit of the same batch at the same instant
- If a batch's quantity is edited down to exactly the units already returned (for example 4 of 10 returned, then quantity changed to 4), it stays active with 0 units left instead of becoming "Returned". Found during code review
- The 15-day and 45-day status limits are fixed in code, not configurable in the app
- Dates use calendar days, and the "today" used for status is taken from the server's clock

## What I would do next

- Automated API tests with an in-memory MongoDB
- A return history for each batch (date and units of every return), with undo
- A proper form for entering the units to return
- Mark a batch as returned when its quantity is edited down to the units already returned
- Guard against simultaneous changes to a batch, for example with Mongoose's `optimisticConcurrency` option
- Authentication and multiple shops
- Reminders for batches entering the "Return now" window
- CSV import for stock