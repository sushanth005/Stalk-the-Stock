# FinResearch AI — Local Setup Guide

## Prerequisites
- **Node.js** v18+ (LTS recommended) — [nodejs.org](https://nodejs.org)
- **npm** v9+
- **Groq API Key** — free at [console.groq.com](https://console.groq.com)

---

## Step 1 — Clone / Extract the Project
```bash
# If you received a zip, extract it. Structure should look like:
# Stock/
#   ├── backend/
#   ├── frontend/
#   ├── setup.md
#   └── README.md
```

---

## Step 2 — Configure Environment Variables (Backend)

```bash
cd backend
copy .env.example .env      # Windows
# cp .env.example .env      # Mac/Linux
```

Open `.env` and fill in your values:
```env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

> **Where to get your Groq API Key:**
> 1. Visit https://console.groq.com
> 2. Sign up / log in (free)
> 3. Go to API Keys → Create API Key
> 4. Copy it into your `.env`

---

## Step 3 — Install Backend Dependencies

```bash
# From the project root
cd backend
npm install
```

This installs: express, better-sqlite3, groq-sdk, yahoo-finance2, zod, helmet, cors, axios, express-rate-limit, dotenv

---

## Step 4 — Install Frontend Dependencies

```bash
# Open a new terminal
cd frontend
npm install
```

This installs: react, react-router-dom, tailwindcss, recharts, lucide-react, framer-motion, axios, typescript, vite

---

## Step 5 — Start the Backend

```bash
cd backend
npm run dev
```

**Expected output:**
```
✓ Database initialized at ./data/finresearch.db
✓ Seed data inserted (sector benchmarks, glossary, mutual funds)
🚀 FinResearch AI Backend running on port 3001
   Environment: development
   Database: ./data/finresearch.db
```

> The SQLite database is auto-created at `backend/data/finresearch.db` on first run.  
> Seed data (sector benchmarks, glossary, mutual funds) is inserted automatically.

---

## Step 6 — Start the Frontend

```bash
# In a second terminal
cd frontend
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## Step 7 — Verify the Application

### Check Backend Health
```bash
curl http://localhost:3001/api/health
# Expected: {"success":true,"data":{"status":"ok","uptime":...}}
```

### Check Seed Data
```bash
curl http://localhost:3001/api/sectors
curl http://localhost:3001/api/glossary
curl http://localhost:3001/api/funds/top
```

### Test Stock Lookup (NSE)
```bash
curl "http://localhost:3001/api/stock/TCS.NS"
```

### Test Stock Lookup (BSE)
```bash
curl "http://localhost:3001/api/stock/500325.BO"
```

### Test AI Explanation
```bash
curl -X POST http://localhost:3001/api/explain \
  -H "Content-Type: application/json" \
  -d '{"symbol": "TCS.NS"}'
```

### Open the Frontend
Navigate to **http://localhost:5173** in your browser.

---

## Step 8 — Key Flows to Test

| Flow | Steps |
|------|-------|
| Stock Research | Type `TCS` in search → click result → view metrics |
| AI Explanation | On any stock page → "AI Explain" tab → "Explain this stock" |
| Compare Stocks | Navigate to Compare → Add TCS.NS and INFY.NS |
| Mutual Funds | Navigate to Funds → Search "HDFC" or browse top funds |
| Sectors | Navigate to Sectors → Click IT Services |
| Glossary | Navigate to Glossary → search "P/E" |
| Watchlist | Navigate to Watchlist → Create list → Add stocks |

---

## Troubleshooting

### `better-sqlite3` fails to install
```bash
# On Windows, you may need build tools:
npm install --global windows-build-tools
# Or install Visual Studio Build Tools from visualstudio.microsoft.com
```

### Yahoo Finance returns no data
- Check your internet connection
- Some symbols require the exact suffix: `.NS` for NSE, `.BO` for BSE
- Try: `TCS.NS`, `RELIANCE.NS`, `HDFCBANK.NS`
- US stocks: `AAPL`, `GOOGL`, `MSFT` (no suffix needed)

### Groq API errors
- Verify `GROQ_API_KEY` in `.env` is correct
- Free tier has rate limits — wait a moment and retry
- The app caches explanations for 24h to minimize API calls

### Port conflicts
- Backend defaults to `3001` — change `PORT` in `.env`
- Frontend defaults to `5173` — change in `vite.config.ts`

### Database issues
- Delete `backend/data/finresearch.db` to reset and re-seed
- The database is recreated automatically on next `npm run dev`

---

## Development Notes

### Hot Reload
Both servers support hot reload:
- Backend: uses `node --watch` (Node.js 18+ built-in)
- Frontend: Vite HMR

### API Proxy
The Vite dev server proxies `/api/*` to `http://localhost:3001`, so frontend code uses `/api/stock/TCS.NS` without CORS issues.

### Caching
- Stock prices: 1-hour in-memory cache
- Fundamentals: 4-hour in-memory cache  
- AI explanations: 24-hour DB cache (SQLite)
- Mutual fund data: 30-minute cache

### Adding New Stocks to Watchlist
The watchlist is stored in SQLite. Use the UI on the Watchlist page or call the API directly:
```bash
curl -X POST http://localhost:3001/api/watchlists \
  -H "Content-Type: application/json" \
  -d '{"name": "My Portfolio", "symbols": ["TCS.NS", "INFY.NS"]}'
```
