# Aarthik — Money, made visible.

A local-first, AI-powered personal accounting assistant for individuals and households in India. Aarthik is a private financial ledger with statement uploads, budgets, Indian tax notes, and an AI chat that answers only from your own recorded numbers — no bank connection, no cloud sync, no tracking. Your ledger lives in a SQLite file on your machine and never leaves it.

Built for people who want to see exactly where their money goes — salary, freelance income, rent, groceries, UPI spends — and get honest, grounded answers about it, without handing their bank logins to a third-party app.

> **Aarthik is not a Chartered Accountant, and it never claims to be one.** Tax notes are general information with their assumptions shown. Every figure the AI reports comes from SQL computed over your ledger — it never estimates or guesses unrecorded numbers.

## Live demo

**[shivvpokhariya-lgtm.github.io/aarthik](https://shivvpokhariya-lgtm.github.io/aarthik/)**

This is the frontend only — the landing page and app shell. Login, the demo vault, ledger, budgets, and AI chat need the local server running (see Quick start), because GitHub Pages can't run the Express + SQLite backend.

---

## Features

- **Ledger** — Record, edit, search, and filter income and expense transactions by month, category, and type, with inflow / outflow / remaining summaries.
- **Statement upload** — Upload a bank/UPI statement (CSV or TXT, up to 10 MB) or paste statement text. Rows are parsed, auto-categorized with a confidence score, and shown for review — nothing is saved until you confirm. Indian dates (`DD/MM/YYYY`) are parsed correctly.
- **Budgets** — Monthly limits per category with under / warning (≥70%) / over (≥100%) status, an inflow-vs-outflow trend chart, and plain-English budget warnings.
- **Tax notes** — FY 2025-26 new-regime vs old-regime comparison computed from your actual recorded income, with standard deduction, 80C / 80D, 87A rebate, and 4% cess. Every assumption is listed in the UI.
- **Ask Aarthik (AI chat)** — Ask questions in plain English ("How much did I spend on food and dining?"). Answers are computed from SQL over your ledger and saved as chat history. Works in clearly-labelled **MOCK mode** with no API key, or live via Gemini / OpenAI.
- **Demo account** — One-click demo vault pre-seeded with three months of realistic Indian data (salary, freelance, rent, UPI spends), so the whole app can be explored without creating an account.
- **Account controls** — Sign up / log in, update profile, and permanently purge your vault (type `DELETE` to confirm — it deletes your transactions, budgets, and AI history from the local database).

---

## Tech stack

| Layer | Technology |
|---|---|
| Client | React 19 + Vite 6, Tailwind CSS 3, framer-motion, Geist font |
| Server | Express 4 on Node.js (`node:sqlite`, `DatabaseSync`) |
| Auth | JWT (`jsonwebtoken`, 7-day tokens), `bcryptjs` (cost 12) |
| Uploads | `multer` (in-memory, 10 MB max) |
| AI | Mock engine (built in) / Gemini (`gemini-1.5-flash`) / OpenAI (`gpt-4o-mini`) |
| Dev runner | `concurrently` (server + client together) |

Requires **Node.js >= 22** (uses the built-in `node:sqlite` module — no separate database server).

---

## Quick start

```bash
npm install
npm run dev
```

- API server: http://localhost:5001
- Client (Vite): http://localhost:5173 — `/api` requests are proxied to the server in dev.
- Health check: `GET /api/health` → `{ status: "ok", service: "Aarthik Core", ... }`

Production:

```bash
npm run build && npm start
```

`npm start` runs the API server with `NODE_ENV=production`; it serves the built client from `dist/` same-origin, so no CORS is needed in production.

Other scripts: `npm run server` (API only), `npm run client` (Vite only), `npm run preview` (preview the production build).

---

## Environment variables

Copy `server/.env.example` to `server/.env` and adjust. All variables are optional — the app runs with defaults.

| Variable | Default | Notes |
|---|---|---|
| `JWT_SECRET` | auto-generated | If missing or shorter than 32 chars, a random 48-byte secret is generated once and saved to `server/.env`. **Keep that file private — never commit it.** |
| `DEMO_MODE` | enabled | Set to `false` to disable the one-click demo login (`POST /api/auth/demo` returns 404). |
| `AI_PROVIDER` | `mock` | `mock` \| `gemini` \| `openai`. Without a key, or with `mock`, the deterministic local mock engine is used and clearly labelled as MOCK. |
| `AI_API_KEY` | — | API key for the chosen live provider. Never commit a real key. |
| `PORT` | `5001` | API server port. |
| `NODE_ENV` | `development` | `production` serves the built client from `dist/`. |

---

## Project structure

```
aarthik/
├── package.json                 # Scripts, dependencies, Node >=22 engine
├── package-lock.json            # Pinned dependency tree (npm install)
├── vite.config.js               # Vite config: React plugin, /api proxy to :5001 in dev
├── tailwind.config.js           # Custom palette (black abyss, cyan, violet), Geist fonts, spacing
├── postcss.config.js            # Tailwind + Autoprefixer
├── client/
│   ├── index.html               # App shell: title "Aarthik — Money, made visible.", favicon, Geist fonts
│   └── src/
│       ├── main.jsx             # React entrypoint; reroutes /api calls to :5001 when served elsewhere
│       ├── App.jsx              # Auth gate: LandingPage when logged out, Console when logged in
│       ├── index.css            # Geist @font-face, black-abyss theme, entrance animations, reduced-motion
│       ├── utils/
│       │   └── formatters.js    # formatINR (en-IN, e.g. ₹1,25,000), formatDate, formatMonthYear
│       └── components/
│           ├── LandingPage.jsx        # Public hero + capabilities + footer; information only, no product UI
│           ├── Header.jsx             # Landing-page auto-hiding nav: brand, Capabilities anchor, "Use aarthik"
│           ├── CapabilityShowcase.jsx # Landing feature sections: cash velocity, statement audit, AI preview, tax, sovereignty
│           ├── Console.jsx            # Post-login workspace: tab nav (Ledger / Upload / Budgets / Tax Notes / Ask Aarthik), summary strip
│           ├── MoneyField.jsx         # Animated remaining-cash focal number with particle-flow canvas + category chips
│           ├── TransactionLedger.jsx  # Filterable, searchable ledger table with edit / delete actions
│           ├── TransactionModal.jsx   # Add / edit transaction form (IST-local date default)
│           ├── StatementUpload.jsx    # File / paste statement upload with review-before-commit row table
│           ├── BudgetCharts.jsx       # SVG inflow/outflow trend chart + per-category budget limit editor
│           ├── TaxNotes.jsx           # New- vs old-regime comparison UI from /api/tax/assessment
│           ├── AskAarthik.jsx         # AI chat UI: history, budget warnings, live/mock mode notice
│           ├── LoginModal.jsx         # Sign in / sign up + one-click demo vault entry
│           ├── DeleteAccountModal.jsx # Type-DELETE confirmation to permanently purge the vault
│           ├── RibbonGlow.jsx         # WebGL2 interactive ribbon shader background
│           ├── AbyssDiamondCanvas.jsx # Animated ASCII/glyph diamond canvas (landing backdrop)
│           └── Icons.jsx              # Inline SVG icon set used across the UI
└── server/
    ├── index.js                 # Express entrypoint: env loading, security headers, CORS, rate limits, route mounts, static dist + SPA fallback
    ├── .env.example             # Placeholder-only env template (no real secrets)
    ├── ai/
    │   └── index.js             # askAI engine: mock / Gemini / OpenAI, sensitive-data masking, SQL-grounded context
    ├── db/
    │   └── index.js             # SQLite schema (server/db/aarthik.db) + seeded demo user and data
    ├── routes/
    │   ├── auth.js              # /api/auth — signup, login, demo, me, profile, delete-account
    │   ├── transactions.js      # /api/transactions — list (with filters), create, update, delete
    │   ├── ai.js                # /api/ai — status, chat, history, budget-warnings
    │   ├── tax.js               # /api/tax — FY 2025-26 tax assessment
    │   ├── upload.js            # /api/upload — parse + confirm statement rows
    │   ├── budgets.js           # /api/budgets — list, upsert limit, analytics trends
    │   └── authMiddleware.js    # requireAuth: Bearer JWT → req.user { id, email, name }
    ├── middleware/
    │   ├── rateLimit.js         # Tiny in-memory per-IP sliding-window limiter (429 + Retry-After)
    │   └── securityHeaders.js   # nosniff, X-Frame-Options DENY, no-referrer, restrictive Permissions-Policy
    └── utils/
        ├── jwt.js               # getJwtSecret (env / persisted auto-generated, never hardcoded) + generateToken (7d)
        ├── validate.js          # Amount ceiling, month/date validation, text/source/confidence cleaners
        └── statementParser.js   # Indian-date parsing, merchant-keyword auto-categorization, CSV/text statement parsing
```

---

## API endpoints

Base URL `/api`. All endpoints except signup/login/demo and `/api/health` require `Authorization: Bearer <token>`.

**Auth — `/api/auth`**

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Create account (email, password min 8 chars, name ≤ 80). Creates 5 starter budgets. Returns 201 + token. |
| POST | `/auth/login` | Log in. Returns token + user. |
| POST | `/auth/demo` | One-click login to the seeded demo vault. Returns 404 when `DEMO_MODE=false`. |
| GET | `/auth/me` | Current user (from token). |
| PUT | `/auth/profile` | Update name / occupation. |
| DELETE | `/auth/delete-account` | Deletes the user's transactions, budgets, and AI conversations, then the user. |

**Transactions — `/api/transactions`** (all require auth)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/transactions?month=&category=&search=&type=&limit=&offset=` | List transactions (default limit 1000, max 5000) plus `summary` (income / expenses / remaining), `categories`, and `availableMonths` in one response. |
| POST | `/transactions` | Create a transaction (amount, type income/expense, category, date, note, source, confidence). |
| PUT | `/transactions/:id` | Update a transaction. |
| DELETE | `/transactions/:id` | Delete a transaction. |

**AI — `/api/ai`** (all require auth)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/ai/status` | `{ mode: "mock" \| "live", provider, figuresComputedLocally: true }` |
| POST | `/ai/chat` | Ask a question (max 1000 chars). Saves user + assistant turns. Context is built strictly from SQL: current + previous month income/expenses/categories, budgets vs actuals, top 5 spends. |
| GET | `/ai/history` | Chat history (limit 50). |
| DELETE | `/ai/history` | Clear chat history. |
| GET | `/ai/budget-warnings` | Plain-sentence budget warnings, levels `critical` / `caution`. |

**Budgets — `/api/budgets`** (all require auth)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/budgets?month=` | Limits + that month's spend per category, with status under / warning / over, limit, spent, remaining, overBy, ratio. |
| PUT | `/budgets/:category` | Upsert a monthly limit for a category (zero limit allowed). |
| GET | `/budgets/analytics` | Monthly inflow / outflow / net trends. |

**Tax — `/api/tax`** (all require auth)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tax/assessment` | FY 2025-26 new- vs old-regime estimate from recorded income, with explicit `assumptions` and a "not a CA" disclaimer. |

**Upload — `/api/upload`** (all require auth)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload/parse` | Parse a statement file (`.csv` / `.txt`, 10 MB max, multipart field `statementFile`) or pasted `rawText` (2 MB max). Returns rows for review — nothing is saved. Max 1000 rows. Temp files are deleted after reading. |
| POST | `/upload/confirm` | Save reviewed rows to the ledger; reports saved vs skipped (invalid) rows. |

**Health**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | `{ status: "ok", service: "Aarthik Core", ... }` — no auth. |

**Rate limits** (in-memory, per IP): auth login / signup / demo — 30 requests/min; `/api/ai/chat` — 40 requests/min. Exceeding returns 429 with a `Retry-After` header.

---

## Database

Local SQLite file: **`server/db/aarthik.db`** (created on first run; `PRAGMA foreign_keys = ON`). No database server needed.

| Table | Columns |
|---|---|
| `users` | `id`, `email` (unique), `password_hash`, `name`, `occupation` (default `'Salaried'`), `created_at` |
| `transactions` | `id`, `user_id` (FK → users, cascade delete), `amount` REAL, `type` CHECK `income`/`expense`, `category`, `date` TEXT, `note`, `source` (default `'manual'`), `confidence` (default `1.0`), `created_at` |
| `budgets` | `id`, `user_id` (FK cascade), `category`, `monthly_limit`, UNIQUE(`user_id`, `category`) |
| `ai_conversations` | `id`, `user_id` (FK cascade), `role` CHECK `user`/`assistant`, `content`, `created_at` |

**Seeded demo user** — created automatically on first run: **Aarav Sharma** (`aarav@aarthik.in`, "Senior UX Engineer & Freelancer"), with 8 default budgets (Rent & Housing ₹35,000; Groceries ₹16,000; Food & Dining ₹10,000; Fuel & Transport ₹9,000; Subscriptions & Bills ₹6,500; Health & Wellness ₹8,000; Electronics & Work ₹25,000; Personal & Leisure ₹12,000) and ~44 transactions across Aug–Oct 2026 (salary ₹1,45,000/month, freelance income, rent ₹32,000, UPI spends, etc.). New signups get 5 starter budgets instead. Log in to the demo vault with one click — no password needed (`POST /api/auth/demo`).

---

## AI modes and honesty rules

- **Providers:** `mock` (default), `gemini` (`gemini-1.5-flash`), `openai` (`gpt-4o-mini`). Set `AI_PROVIDER` + `AI_API_KEY` for live mode; otherwise the app runs the deterministic local mock engine and the UI says so.
- **Figures strictly from SQL.** The context handed to the AI is computed by SQL over your ledger (monthly totals, category sums, budget vs actuals, top spends). The AI never estimates or invents unrecorded numbers; the mock engine branches on the question topic (food/dining, rent, summary, budget status) and always quotes computed figures.
- **Masking.** Before anything is sent to a live provider, `maskSensitiveData` masks card numbers (••••), bank account numbers, and phone numbers inside UPI IDs.
- **Live providers fall back to mock** on error, and the response still says which mode answered.
- **Never a CA.** Aarthik never claims to be or replace a Chartered Accountant. Tax notes are estimates: the response carries explicit `assumptions` (e.g. 80C assumed fully utilized at ₹1,50,000; 80D capped at ₹25,000 from health-insurance-like entries; income annualized from recorded months) and the UI shows a "General information only" disclaimer at all times.

Tax rules encoded (FY 2025-26): new-regime slabs 0–4L nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L 20%, 20–24L 25%, above 24L 30%; old-regime slabs; 87A rebate (new ≤ ₹12L, old ≤ ₹5L); 4% Health & Education Cess; GST threshold ₹20L for services; 44ADA presumptive taxation at 50% for income under ₹75L.

---

## Security notes

- **Local-first.** The ledger, budgets, and chat history live in `server/db/aarthik.db` on your machine. There is no bank connection, no cloud sync, no analytics, and no telemetry. Statement files are parsed in memory on-device.
- **Auth.** Passwords are hashed with `bcryptjs` (cost 12). Sessions are JWTs (7-day expiry) signed with a secret that is either your `JWT_SECRET` (≥ 32 chars) or a random secret generated once and persisted to `server/.env` — never a hardcoded public value.
- **Input validation.** Amounts are capped at ₹100 crore per entry; month keys (`YYYY-MM`, 2000–2100) and dates (real calendar dates) are validated; transaction sources are whitelisted (`manual`, `statement`, `receipt`, `pdf`, `upload`, `api`).
- **Upload safety.** Statement uploads are limited to 10 MB, `.csv`/`.txt` only, max 1000 rows; pasted text is capped at 2 MB; uploaded temp files are deleted after parsing; parsed rows are never saved without your explicit confirm.
- **Headers & limits.** Security headers (`nosniff`, `DENY` framing, `no-referrer`, camera/mic/geolocation disabled), JSON body limit 1 MB, per-IP rate limits on auth and AI chat.
- **Not encrypted at rest.** The local SQLite file is private to your device but **not encrypted** — anyone with access to the machine and the file can read it. Keep the device itself secured, and never share `server/db/aarthik.db` or `server/.env`.

---

## Fonts

The six Geist font files the CSS references live in `client/public/fonts/` in this repo (`geist-sans/Geist-Variable.woff2`, `Geist-Bold.woff2`, `Geist-SemiBold.woff2`, `Geist-Medium.woff2`, `Geist-Regular.woff2`, `geist-mono/GeistMono-Variable.woff2`), so a fresh clone renders with the exact intended typography. The other 39 font files and `client/public/abyss-diamond.jpg` are not referenced by any code and are not needed.

---

## What is NOT in this repo (and why)

- `node_modules/` — installed by `npm install` from `package-lock.json`; never committed.
- `dist/` — Vite build output, regenerated by `npm run build`.
- `server/db/aarthik.db` — the live SQLite database with real user data; created on first run and seeded with the demo user. Never commit a database.
- `server/.env` — real secrets (JWT secret, API keys). Only the placeholder `server/.env.example` is committed.
- `uploads/` / `server/uploads/` — temporary uploaded statement files (deleted after parsing).
- `screenshots/`, root `assets/` and `fonts/` — build artefacts and local copies; not part of the source. (The six Geist font files the CSS actually references are an exception — see Fonts above.)

---

## Open items

- **Stocks / market watchlist — not yet built.** Open question: a full stocks feature vs a small Watchlist tab (5 stocks). Nothing in the current code fetches market data.
