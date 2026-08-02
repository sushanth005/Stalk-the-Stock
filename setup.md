# Stalk the Stock — Local Setup & Operations Guide

This guide describes how to configure, run, test, and troubleshoot the Stalk the Stock project locally on Windows, macOS, or Linux.

---

## 📋 Prerequisites
*   **Node.js** v18+ (LTS recommended)
*   **npm** v9+
*   **Groq API Key**: Get a free key at [console.groq.com](https://console.groq.com)
*   *Optional*: **Finnhub API Key** (for automatic fallback provider) from [finnhub.io](https://finnhub.io)

---

## 🛠️ Step-by-Step Installation

### Step 1: Configure Environment Variables (Backend)
Navigate to the `backend` folder and create a `.env` file based on `.env.example`:

```bash
cd backend
copy .env.example .env      # Windows PowerShell/CMD
# cp .env.example .env      # macOS/Linux
```

Open `.env` in a text editor and configure the variables:
```env
GROQ_API_KEY=gsk_your_groq_key_here
FINNHUB_API_KEY=your_optional_finnhub_key_here
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

### Step 2: Install Backend Dependencies & Seed DB
Install Node modules and launch the backend server:

```bash
cd backend
npm install
npm run dev
```

**Expected Startup Output:**
```
🗄️  Initializing database...
✓ Database ready at ./data/finresearch.db

🚀 FinResearch AI Backend running!
   ➜ http://localhost:3001
   Environment: development
   Database: ./data/finresearch.db
```

> **Note**: The SQLite database file will be auto-generated at `backend/data/finresearch.db` on first run, and the tables will be automatically seeded with default sector benchmarks, glossary terms, and mutual fund schemas.

---

### Step 3: Install Frontend Dependencies & Start Client
In a second terminal window, install modules and start the Vite development server:

```bash
cd frontend
npm install
npm run dev
```

**Expected Startup Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Now, navigate to **http://localhost:5173** in your web browser.

---

## 🔌 API Verification & Testing

Use `curl` or PowerShell `Invoke-RestMethod` to verify that backend services are active:

### 1. Health Status
```bash
curl http://localhost:3001/api/health
# Expected: {"success":true,"data":{"status":"ok","uptime":...}}
```

### 2. Live Market Aggregator (Indices, News, Sector Performance)
```bash
curl http://localhost:3001/api/market-data
```
Verify that the output contains live index pricing for NIFTY 50 and SENSEX, parsed Moneycontrol news items, dynamic Fear & Greed index estimation, and calculated sector averages.

### 3. Yahoo Finance & Finnhub Fallback Stock Lookup
```bash
curl http://localhost:3001/api/stock/RELIANCE.NS
```
For BSE:
```bash
curl http://localhost:3001/api/stock/500325.BO
```
For US stocks:
```bash
curl http://localhost:3001/api/stock/AAPL
```

### 4. AI Stock Explanations (Cached in DB)
```bash
curl -X POST http://localhost:3001/api/explain \
  -H "Content-Type: application/json" \
  -d '{"symbol": "TCS.NS"}'
```

### 5. Chat Assistant API (Groq)
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is ROCE?", "history": []}'
```

---

## 🔍 Troubleshooting & Resetting

### 1. Resetting the SQLite Database
If the database schema becomes corrupted or you wish to force re-seeding:
1.  Stop the backend process (`Ctrl+C`).
2.  Delete the file `backend/data/finresearch.db`.
3.  Restart the backend with `npm run dev` to automatically recreate and re-seed.

### 2. Handling 429 Too Many Requests (Yahoo Finance Rate Limits)
The application includes multiple mechanisms to prevent hitting Yahoo rate limits:
*   **Sequential Fetching**: Requests are resolved sequentially inside controller loops rather than firing in parallel.
*   **Deduplication lock**: Concurrent requests for the same symbol are joined to run as a single execution.
*   **In-Memory Caching**: Prices are cached for 1 minute; fundamentals are cached for 5 minutes.
*   **Transparent Finnhub Fallback**: If you add `FINNHUB_API_KEY` to `.env`, the application automatically redirects calls to Finnhub if Yahoo Finance encounters a 429 or service failure.

### 3. Light Theme Visibility Problems
If borders, text input fields, or hover overlays are hard to view in light mode:
*   Check that [index.css](file:///c:/Users/Sushanth%20Bandari/Desktop/Stock/frontend/src/index.css) has the `.dark` class rules correct.
*   The system applies overrides specifically for light mode through the selector `html:not(.dark)` at the bottom of the stylesheet. Ensure this block is intact and compiling cleanly through Vite.

---

## 📦 Production Builds

To compile the application for deployment:

### Backend Production Launch:
```bash
cd backend
npm run build # (if compiling JS) or simply run using standard node
NODE_ENV=production node src/index.js
```

### Frontend Static Build:
```bash
cd frontend
npm run build
```
This outputs a static single-page application in `frontend/dist` ready to be hosted on Vercel, Netlify, or AWS S3.
