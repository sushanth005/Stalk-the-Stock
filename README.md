# FinResearch AI 🚀

**AI-powered financial research tool for Indian (NSE/BSE) and global markets.**

Search a stock → get key ratios with sector context → receive a plain-language AI explanation → compare stocks side-by-side → discover mutual funds.

---

## ✨ Features

### Core Features
| Feature | Description |
|---------|-------------|
| 📈 **Stock Research** | Full profile, price, 52-week range, fundamentals for NSE/BSE/Global stocks |
| 🤖 **AI Explanation** | Groq LLaMA 3.3-70B generates beginner-friendly stock analysis (cached 24h) |
| ⚖️ **Sector Benchmarks** | Visual comparison of P/E, ROCE, ROE, margins vs healthy sector ranges |
| 🔄 **Stock Comparison** | Side-by-side comparison of up to 4 stocks with grouped bar charts |
| 💰 **Mutual Funds** | Search and browse Indian mutual funds via mfapi.in |
| 📖 **Glossary** | Beginner-friendly definitions for 10+ financial terms with inline tooltips |
| 📋 **Watchlist** | Create and manage multiple watchlists with live price updates |
| 🗺️ **Sector Overview** | Visual sector heat-map with benchmark ranges |

### Extra Features
| Feature | Description |
|---------|-------------|
| ⌨️ **Keyboard Shortcuts** | `/` or `Ctrl+K` to focus search, arrow keys for navigation |
| 💾 **CSV Export** | Export stock comparisons as CSV |
| 🦴 **Skeleton Loaders** | Polished loading states for all data-heavy screens |
| 📱 **Responsive Design** | Fully responsive with mobile bottom navigation |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  React 18 + Vite + TypeScript + Tailwind CSS            │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │    │
│  │  │ HomePage │ │StockPage │ │ComparePg │ │FundsPage │  │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │    │
│  │  ┌──────────────┐ ┌─────────────┐ ┌───────────────┐   │    │
│  │  │ SectorsPage  │ │GlossaryPage │ │WatchlistPage  │   │    │
│  │  └──────────────┘ └─────────────┘ └───────────────┘   │    │
│  │  Components: Navbar, Sidebar, SearchBar, MetricCard,   │    │
│  │  AIExplanation, SectorChart, GlossaryTooltip, ...      │    │
│  └──────────────────────────────┬──────────────────────────┘    │
└─────────────────────────────────┼───────────────────────────────┘
                                  │ HTTP (Vite proxy → :3001)
┌─────────────────────────────────┼───────────────────────────────┐
│                    NODE.JS BACKEND (:3001)                       │
│  ┌──────────────────────────────▼──────────────────────────┐    │
│  │  Express + ESM  │  Helmet │  CORS │  Rate Limit │  Zod  │    │
│  └─────────────────────────────────────────────────────────┘    │
│  ┌───────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐      │
│  │  /stock   │ │ /compare │ │ /explain │ │ /funds       │      │
│  │  /search  │ │ /sectors │ │/glossary │ │ /watchlists  │      │
│  └─────────────────────────────────────────────────────────┘    │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Services Layer                                        │     │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────────────┐ │     │
│  │  │  Yahoo     │ │  Groq AI   │ │  MFAPI.in          │ │     │
│  │  │  Finance   │ │  LLaMA 3.3 │ │  Mutual Funds      │ │     │
│  │  └────────────┘ └────────────┘ └────────────────────┘ │     │
│  │  ┌────────────┐ ┌────────────┐                         │     │
│  │  │  Sector    │ │  Cache     │                         │     │
│  │  │  Service   │ │  Service   │                         │     │
│  │  └────────────┘ └────────────┘                         │     │
│  └────────────────────────────────────────────────────────┘     │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  SQLite (better-sqlite3) → data/finresearch.db         │     │
│  │  companies │ financials │ prices │ sector_benchmarks   │     │
│  │  glossary  │ mutual_funds │ explanations_cache         │     │
│  │  watchlists                                            │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
         │                        │                    │
    yahoo-finance2            groq-sdk              axios → mfapi.in
    (NSE/BSE/Global)       (LLaMA 3.3-70b)       (Indian MF data)
```

---

## 📁 Project Structure

```
Stock/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── index.js          # App config from env vars
│   │   ├── db/
│   │   │   └── schema.js         # SQLite init, tables, seed data
│   │   ├── routes/
│   │   │   ├── index.js          # Route aggregator
│   │   │   ├── stock.js          # Stock + explain routes
│   │   │   ├── funds.js          # Mutual fund routes
│   │   │   ├── sectors.js        # Sector routes
│   │   │   ├── glossary.js       # Glossary routes
│   │   │   └── watchlists.js     # Watchlist CRUD routes
│   │   ├── services/
│   │   │   ├── yahooFinanceService.js  # Yahoo Finance integration
│   │   │   ├── mfapiService.js         # mfapi.in integration
│   │   │   ├── groqService.js          # Groq AI integration
│   │   │   ├── sectorService.js        # Sector benchmark logic
│   │   │   └── cacheService.js         # In-memory + DB cache
│   │   ├── controllers/
│   │   │   ├── stockController.js
│   │   │   ├── explainController.js
│   │   │   ├── fundController.js
│   │   │   ├── sectorController.js
│   │   │   ├── glossaryController.js
│   │   │   └── watchlistController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js   # Global error handling
│   │   │   └── validate.js       # Zod validation middleware
│   │   ├── utils/
│   │   │   ├── response.js       # Standard API response helpers
│   │   │   └── format.js         # Number/currency formatters
│   │   └── index.js              # Express app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/           # Navbar, Sidebar
│   │   │   ├── Stock/            # StockHeader, MetricCard, SectorChart, AIExplanation
│   │   │   ├── Search/           # SearchBar with autocomplete
│   │   │   ├── Charts/           # MiniSparkline
│   │   │   ├── Glossary/         # GlossaryTooltip
│   │   │   └── UI/               # Badge, SkeletonLoader, EmptyState
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── StockPage.tsx
│   │   │   ├── ComparePage.tsx
│   │   │   ├── FundsPage.tsx
│   │   │   ├── SectorsPage.tsx
│   │   │   ├── GlossaryPage.tsx
│   │   │   └── WatchlistPage.tsx
│   │   ├── hooks/
│   │   │   ├── useStock.ts
│   │   │   └── useWatchlist.ts
│   │   ├── lib/
│   │   │   └── api.ts            # Axios API client
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── tsconfig.json
├── setup.md
└── README.md
```

---

## 🔌 API Reference

### Stock
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/stock/:symbol` | Full stock profile + fundamentals + sector comparison |
| `GET` | `/api/compare?symbols=TCS.NS,INFY.NS` | Compare multiple stocks (max 4) |
| `GET` | `/api/search?q=tata` | Search stocks by name/symbol |
| `POST` | `/api/explain` | Get/generate AI explanation `{ symbol, force_refresh? }` |

### Mutual Funds
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/funds/top` | Curated list of top Indian funds |
| `GET` | `/api/funds/search?q=hdfc` | Search mutual funds |
| `GET` | `/api/funds/:code` | Fund details by scheme code |

### Sectors & Glossary
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/sectors` | All sectors with benchmarks |
| `GET` | `/api/sectors/:sector` | Detailed benchmarks for one sector |
| `GET` | `/api/glossary` | All glossary terms |
| `GET` | `/api/glossary/:term` | Single term definition |

### Watchlists
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/watchlists` | List all watchlists |
| `POST` | `/api/watchlists` | Create watchlist `{ name, symbols[] }` |
| `PUT` | `/api/watchlists/:id` | Update watchlist |
| `DELETE` | `/api/watchlists/:id` | Delete watchlist |
| `GET` | `/api/watchlists/:id/stocks` | Get stock quotes for watchlist |

### Response Format
All endpoints return:
```json
{ "success": true, "data": { ... } }
// or
{ "success": false, "error": "message" }
```

---

## 🔑 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | ✅ Yes | — | Groq API key from console.groq.com |
| `PORT` | No | `3001` | Backend server port |
| `NODE_ENV` | No | `development` | `development` or `production` |
| `FRONTEND_URL` | No | `http://localhost:5173` | Frontend URL for CORS |

---

## 🧠 AI Explanation Details

- **Model**: `llama-3.3-70b-versatile` (via Groq)
- **Temperature**: 0.3 (consistent, factual)
- **Max tokens**: 350
- **Cache TTL**: 24 hours (SQLite)
- **Prompt strategy**: One-shot, grounded only in provided data (no hallucination)

### System Prompt Used:
> *"You are a friendly Indian stock market analyst speaking to a beginner. Use ONLY the JSON data and sector ranges given to you. Explain P/E and ROCE in one simple sentence each. State whether the valuation looks reasonable versus the sector. End with one clear takeaway. Maximum 160 words. Simple language, no invented numbers."*

---

## 📊 Seeded Data

### Sector Benchmarks
| Sector | P/E | ROCE | ROE | EBITDA Margin |
|--------|-----|------|-----|---------------|
| IT Services | 20–35 | 25–45% | 20–40% | 20–35% |
| Banking & NBFC | 10–25 | 8–18% | 12–20% | — |
| FMCG | 35–65 | 30–60% | 25–50% | 15–25% |
| Pharma | 20–40 | 15–30% | 12–25% | 18–30% |
| Manufacturing | 15–30 | 12–25% | 10–20% | 10–20% |

### Glossary Terms
P/E Ratio, ROCE, ROE, EBITDA Margin, Promoter Pledge, Debt-to-Equity, NIM, NPA, Book Value, Dividend Yield

### Mutual Funds
15 real-pattern Indian funds across: Large Cap, Mid Cap, Small Cap, ELSS (Tax Saving), Flexi Cap, Debt categories

---

## 🗺️ Supported Stock Exchanges

| Exchange | Symbol Format | Example |
|----------|--------------|---------|
| NSE India | `SYMBOL.NS` | `TCS.NS`, `RELIANCE.NS` |
| BSE India | `CODE.BO` | `500325.BO` |
| US Markets | `SYMBOL` | `AAPL`, `GOOGL`, `MSFT` |
| Others | Yahoo Finance standard | `0700.HK` |

---

## 🔮 Future Roadmap

### Short Term
- [ ] PostgreSQL (Neon) migration for production
- [ ] User authentication (Clerk or Auth.js)
- [ ] Price history charts (1D/1W/1M/1Y) via Yahoo Finance
- [ ] Real-time WebSocket price updates
- [ ] PDF report export for stock analysis

### Medium Term
- [ ] News headlines integration (RSS or NewsAPI)
- [ ] DCF valuation calculator
- [ ] Insider trading alerts
- [ ] Peer comparison (automatic same-sector peers)
- [ ] Portfolio tracker with P&L calculations

### Long Term
- [ ] Screener with custom filters
- [ ] Technical analysis overlays
- [ ] Push notifications for watchlist price alerts
- [ ] Mobile app (React Native)

---

## 🚀 Moving to Production (Neon PostgreSQL)

1. **Install pg**: `npm install pg`
2. **Replace better-sqlite3** with the `pg` driver
3. **Update schema.js**: Replace SQLite-specific syntax with PostgreSQL DDL
4. **Set DATABASE_URL** in `.env`:
   ```env
   DATABASE_URL=postgresql://user:pass@ep-xxx.neon.tech/finresearch?sslmode=require
   ```
5. **Update queries**: SQLite uses `?` placeholders, PostgreSQL uses `$1, $2, ...`
6. **Deploy backend**: Railway, Render, Fly.io, or Vercel serverless
7. **Deploy frontend**: Vercel, Netlify, or Cloudflare Pages

---

## 📦 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend Framework | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend Framework | Express.js (ESM) |
| Database | SQLite (better-sqlite3) |
| AI | Groq SDK (LLaMA 3.3-70b) |
| Market Data | yahoo-finance2 |
| Fund Data | mfapi.in (free public API) |
| Validation | Zod |
| Security | Helmet + express-rate-limit |

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

*Built with ❤️ for Indian retail investors. Always verify AI-generated insights with official sources before making investment decisions.*
