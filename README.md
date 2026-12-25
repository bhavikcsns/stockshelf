# StockShelf

Grocery inventory and expiry tracking for small stores, built with the MERN stack (MongoDB, Express, React, Node.js).

**The problem:** small grocery stores lose money on stock that expires unnoticed at the back of a shelf, and on items that run out because nobody saw they were low.
**The users:** a **store manager**, who oversees stock and the team, and **clerks**, who receive deliveries and record sales.
**Live demo:** https://stockshelf-ruddy.vercel.app (API: https://stockshelf-api.onrender.com/api/health). The API sleeps when idle, so the first load can take up to a minute.

**What it does:** every delivery is logged as a batch with its own expiry date. StockShelf shows what to pull or discount today, what is running low, and a full log of who moved which stock and when.

## Screenshots

![Dashboard showing expired, expiring and low stock](docs/screenshots/dashboard.png)

| Inventory | On a phone |
| --- | --- |
| <img src="docs/screenshots/inventory.png" alt="Inventory list with search and filters" width="560"> | <img src="docs/screenshots/mobile.png" alt="Dashboard on a phone" width="200"> |

## Features

- Sign up, log in, log out. Passwords are hashed with bcrypt and sessions use JWTs that expire after a day.
- Sign-up needs approval: new accounts start as **waiting for approval** and cannot see or change stock until a store manager approves them on the Team page (or rejects them).
- Roles, enforced on the server:
  - **Waiting for approval:** can log in, but every stock route returns `403`.
  - **Clerk:** view stock, receive batches, edit batch details, record stock in and out.
  - **Store manager:** everything a clerk can do, plus delete batches, approve or reject sign-ups and change team members' roles.
- Full CRUD for batches, with stock changes going through IN/OUT movements so the stock log is always complete.
- A "today" dashboard that lists expired and expiring batches and low stock, plus stock value by category.
- Search, filter, sort and pagination, all done in MongoDB.
- Validation on both the browser and the server, with clear messages.
- Works on phones and laptops.

## Tech stack

| Layer    | Tools |
| -------- | ----- |
| Frontend | React 18, React Router 6, Vite, plain CSS |
| Backend  | Node.js, Express 4, express-validator, express-rate-limit |
| Database | MongoDB with Mongoose 8 |
| Auth     | bcryptjs, jsonwebtoken (JWT) |
| Testing  | Postman collection (45 requests, 66 assertions) |

## Project structure

```
StockShelf/
├── client/                 React app (Vite)
│   └── src/
│       ├── api/client.js   fetch wrapper: adds the token, handles errors
│       ├── context/        AuthContext (logged-in user), ToastContext (messages)
│       ├── components/     reusable pieces: Layout, BatchForm, Modal, ProtectedRoute…
│       ├── pages/          one file per screen
│       └── utils/          formatting helpers
├── server/                 Express API
│   ├── config/db.js        MongoDB connection
│   ├── models/             User, Batch, StockMovement
│   ├── routes/             URL → middleware → controller
│   ├── controllers/        the logic for each endpoint
│   ├── middleware/         auth (protect, authorize), validate, errorHandler
│   ├── validators/         express-validator rules
│   ├── utils/              asyncHandler, HttpError
│   └── seed/seed.js        realistic sample data
└── postman/                collection + local and deployed environments
```

## Getting started

You need **Node.js 18 or newer** and **MongoDB** (running locally, or a MongoDB Atlas connection string).

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and set `JWT_SECRET` to a long random string. You can make one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then load the sample data and start the API:

```bash
npm run seed    # clears the database and loads sample users, batches and history
npm run dev     # starts the API on http://localhost:5050
```

> The API uses port **5050** because macOS uses port 5000 for AirPlay Receiver.

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev     # opens on http://localhost:5173
```

### 3. Log in

`npm run seed` creates two demo accounts. Their passwords are whatever you set as `SEED_MANAGER_PASSWORD` and `SEED_CLERK_PASSWORD` in `server/.env`; they are never stored in this repo.

| Role          | Email                   |
| ------------- | ----------------------- |
| Store manager | `manager@stockshelf.in` |
| Clerk         | `clerk@stockshelf.in`   |

Or create a new account on the sign-up page. It waits for a store manager to approve it on the **Team** page.

## Environment variables

`server/.env`

| Name             | Example                                   | Purpose |
| ---------------- | ----------------------------------------- | ------- |
| `PORT`           | `5050`                                    | API port |
| `MONGO_URI`      | `mongodb://127.0.0.1:27017/stockshelf`    | Database connection |
| `JWT_SECRET`     | a long random string                      | Signs login tokens (the server refuses to start without it) |
| `JWT_EXPIRES_IN` | `1d`                                      | How long a login lasts |
| `CLIENT_URL`     | `http://localhost:5173`                   | Frontend address allowed by CORS (comma-separate several) |
| `SEED_MANAGER_PASSWORD` | your choice                        | Password for the demo manager created by `npm run seed` |
| `SEED_CLERK_PASSWORD`   | your choice                        | Password for the demo clerk created by `npm run seed` |

`client/.env`

| Name           | Example                     |
| -------------- | --------------------------- |
| `VITE_API_URL` | `http://localhost:5050/api` |

Both `.env` files are listed in `.gitignore`; only the `.env.example` files are committed.

## API

All routes start with `/api`. 🔒 means logged in **and approved** (clerk or manager); accounts waiting for approval get `403`. 👑 means store managers only.

| Method | Route                      | Access | What it does |
| ------ | -------------------------- | ------ | ------------ |
| GET    | `/health`                  | public | Health check |
| POST   | `/auth/register`           | public | Create an account (role: `pending` until approved) |
| POST   | `/auth/login`              | public | Log in, returns a JWT |
| GET    | `/auth/me`                 | logged in | The logged-in user, including pending ones (used after a page refresh) |
| GET    | `/batches`                 | 🔒     | List batches. Query: `search`, `category`, `expiryStatus` (`ok`, `expiring-soon`, `expired`), `lowStock=true`, `sort`, `page`, `limit` |
| GET    | `/batches/stats`           | 🔒     | Dashboard totals and value by category |
| GET    | `/batches/categories`      | 🔒     | Category names |
| GET    | `/batches/:id`             | 🔒     | One batch with its stock history |
| POST   | `/batches`                 | 🔒     | Receive a new batch |
| PUT    | `/batches/:id`             | 🔒     | Edit batch details (not quantity) |
| PATCH  | `/batches/:id/movement`    | 🔒     | Record stock `IN` or `OUT` |
| DELETE | `/batches/:id`             | 👑     | Delete a batch and its history |
| GET    | `/movements`               | 🔒     | Stock log. Query: `type`, `page`, `limit` |
| GET    | `/users`                   | 👑     | List the team |
| PATCH  | `/users/:id/role`          | 👑     | Approve a sign-up (`clerk`), change a role, or remove access (`pending`) |
| DELETE | `/users/:id`               | 👑     | Reject a sign-up that is still waiting for approval |

Status codes used: `200` OK, `201` created, `400` invalid input, `401` not logged in, `403` not allowed, `404` not found, `409` duplicate, `429` too many login attempts, `500` server error.

### Testing with Postman

1. In Postman, choose **Import** and select the three files in `postman/`.
2. Pick the **StockShelf Local** environment (top right) and fill in `managerPassword` and `clerkPassword` with your `SEED_…` passwords.
3. Open the **StockShelf API** collection and click **Run**. The login requests save the tokens automatically, and every request has tests (45 requests, 66 assertions). The run deletes its own test batch and test sign-up at the end.

Or from the terminal:

```bash
npx newman run postman/StockShelf.postman_collection.json -e postman/StockShelf-Local.postman_environment.json \
  --env-var managerPassword=... --env-var clerkPassword=...
```

## Design decisions

**Why Context and not Redux?** Only the logged-in user is needed across the whole app. Page data (batches, stock log) belongs to one page each, so it stays in that page's `useState`. One `AuthContext` is enough, and avoids Redux boilerplate.

**Why `ref` + `populate` and not embedding?** A batch can have hundreds of stock movements, and the stock log lists movements across all batches with paging. Keeping movements in their own collection, linked with `ref: 'Batch'` and `ref: 'User'`, keeps batch documents small and lets the log be queried and paginated on its own. `populate` fills in the batch and user names when they are shown.

**Why can't quantity be edited directly?** Every change to stock goes through a movement, so the stock log always explains the current number. A stock OUT is a single atomic `findOneAndUpdate` with `quantity >= n` in the filter, so two clerks can never both take the last units.

**Why do new accounts need approval?** Anyone on the internet can reach the sign-up page, but only the store's own staff should change its stock. So a new account starts as `pending`: it can log in (and see a "waiting for approval" page), but the server's `authorize('manager', 'clerk')` check returns `403` on every stock route. A manager approves it on the Team page. Because `protect` re-reads the user from MongoDB on every request, approval (or removal) takes effect immediately, even on a token issued earlier.

**Where is the token stored, and what's the risk?** The JWT is kept in `localStorage` and sent as `Authorization: Bearer <token>`. It survives a page refresh, which is why the app stays logged in. The risk: any JavaScript running on the page can read `localStorage`, so a cross-site scripting (XSS) bug could steal the token. React escapes everything it renders, which lowers that risk, and tokens expire after one day. A stronger setup is an `httpOnly` cookie, which JavaScript cannot read, plus CSRF protection.

## How one request travels through the app

Example: a clerk takes 3 units out of a batch.

1. **Click:** in `MovementModal.jsx`, the clerk enters 3 and presses *Take out stock*. `handleSubmit` checks the number in the browser.
2. **API call:** `api('/batches/:id/movement', { method: 'PATCH', body })` in `api/client.js` adds the `Authorization` header from `localStorage` and calls `fetch`.
3. **Route:** `routes/batch.routes.js` matches `PATCH /:id/movement`.
4. **Middleware:** `protect` verifies the JWT and loads the user. `movementRules` and `validate` check the id, type and quantity, and answer `400` if anything is wrong.
5. **Controller:** `recordMovement` in `batch.controller.js` runs one atomic update that subtracts 3 only if at least 3 are left, then saves a `StockMovement` with `performedBy` set to the clerk.
6. **MongoDB:** the `batches` and `stockmovements` collections change. You can see this in Compass.
7. **Response:** `201` with the updated batch and the movement.
8. **Screen update:** the modal shows a toast ("Removed 3 × … 17 left"), closes, and the page reloads its data.

## Deployment

```
Browser ──► Vercel (React build)          https://stockshelf-ruddy.vercel.app
   │
   └─ fetch + JWT ──► Render (Express API) https://stockshelf-api.onrender.com/api
                          │
                          └─ Mongoose ──► MongoDB Atlas (free M0 cluster, Mumbai)
```

| Part     | Host          | Settings |
| -------- | ------------- | -------- |
| Database | MongoDB Atlas | Free M0 cluster. The API's database user can only read and write this app's database. |
| API      | Render        | Created from `render.yaml`: root directory `server`, build `npm ci`, start `npm start`, health check `/api/health`. |
| Frontend | Vercel        | Root directory `client`, Vite build. `vercel.json` sends every path to `index.html` so React Router pages work on refresh. |

**How the pieces find each other**

- Render's `MONGO_URI` tells the API where the database is.
- Vercel's `VITE_API_URL` is baked into the React build at build time and tells the browser where the API is.
- Render's `CLIENT_URL` is the Vercel address. CORS only lets requests from that address through, so another website cannot call the API from a visitor's browser.
- Render's `JWT_SECRET` is a different secret from the local one, so local tokens do not work on the live site.

Pushing to `main` redeploys the API on Render automatically. The frontend is deployed with `vercel deploy --prod` from the `client` folder.

Render's free plan sleeps after 15 minutes without traffic, so the first request after that takes about a minute.

## Limitations and future scope

- No password reset or email verification yet.
- One store only; multi-store support would need a `store` field on every record.
- Expiry alerts are only shown in the app; email or WhatsApp alerts would help.
- Barcode scanning on a phone camera would make receiving stock faster.
- Reports such as monthly wastage value and best-selling items.

## Team

Built by a team of three at BMS College of Engineering for a Full Stack Development course. [@bhavikcsns](https://github.com/bhavikcsns) built the React front end and handled the API integration.
