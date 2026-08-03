# Stalk the Stock — FinResearch AI 🚀

**An advanced, AI-powered financial research platform for Indian (NSE/BSE) and global markets.**

Stalk the Stock enables retail investors to look up real-time stock profiles, compare metrics side-by-side with visual peer-group benchmarks, analyze mutual funds, and read plain-English AI financial breakdowns. The application features a dynamic live-updating stock ticker, a custom Moneycontrol RSS news stream with automated sentiment mapping, and an interactive AI financial chat assistant.

---

## ✨ Features

### Core Capabilities
| Feature | Description |
|---------|-------------|
| 📈 **Real-Time Stock Profiles** | Comprehensive profile data, live price ticks, 52-week high/low progress gauges, and key valuation ratios for NSE, BSE, and US/Global symbols. |
| 🤖 **AI Stock Analysis** | Generates detailed, beginner-friendly financial breakdowns of a company's debt, profitability, and valuation using Groq LLaMA 3.3. |
| 🔐 **User Authentication** | Secure signup and login flow utilizing JSON Web Tokens (JWT) for session authentication and `bcryptjs` for secure password hashing. Features a responsive, glassmorphic modal with Tab controls. |
| ⚖️ **Dynamic Sector Performance** | Visualizes peer ROCE, ROE, P/E, and margins benchmarked against healthy sector target ranges. Enriches constituent companies list with live quotes and a dynamic **Sector Comparison Matrix** table. |
| 🔄 **Multi-Stock Comparisons** | Side-by-side comparison of up to 4 stocks with custom metric tables and AI-powered comparative insights. |
| 🧭 **Explore Navigation Toggle** | Sidebar is closed by default to maximize viewing area. Accessible via a header **Explore** button, accompanied by a temporary 5-second coach-mark guide overlay on launch. |
| 📰 **Live RSS News Stream** | Scrapes and parses latest headlines from Moneycontrol RSS feed, mapping live positive, neutral, or negative sentiment. Opens Google search redirect on click. |
| 💬 **AI Chat Assistant** | Floating widget powered by LLaMA 3.3 with conversational context history, support for fullscreen expansions, and history clearing. |
| 📊 **Indian Mutual Funds** | Search, analyze, and browse 15+ curated classes of mutual funds via the free mfapi.in API. |
| 📋 **Watchlist Hub** | Set up multiple custom watchlists with live price feeds. |
| 📖 **Inline Glossary Tooltips** | Hover definitions for 10+ financial metrics (ROCE, P/E, Promotor Pledge, etc.). |
| ↩️ **Global Page Controls** | Added dedicated back navigation buttons across all detail pages to streamline app traversals. |

### Reliability & Resilience Features
*   **Upgraded Integration**: Upgraded to Yahoo Finance `yahoo-finance2` v4 with ESM imports and modular class initialization.
*   **429 Too Many Requests Prevention**: Replaced all parallel fetches (`Promise.all`) with sequential loops.
*   **Exponential Retry Backoff**: Automatic request retry with exponential backoff on transient HTTP errors (429, 503, non-JSON parses).
*   **Concurrent Request Deduplication**: A lock-concurrency cache map merges duplicate backend requests targeting the same stock symbol at the same instant.
*   **Finnhub Fallback Provider**: Automated, transparent failover from Yahoo Finance to Finnhub if Yahoo's services fail.
*   **Optimized Cache TTL**: In-memory caching set to 1 minute for prices and 5 minutes for fundamentals to ensure near-live calculations while avoiding rate limits.
*   **Strict Light-Theme Readability Overrides**: Applied theme-aware `html:not(.dark)` styling overrides for transparent borders, row dividers, input text visibility, and hovers in the light theme without touching the dark theme.

---

## 🏗️ Architecture & Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER (Vite Dev Server)               │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  React 18 + TypeScript + Tailwind CSS                   │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │    │
│  │  │ HomePage │ │StockPage │ │ComparePg │ │FundsPage │  │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │    │
│  │  ┌──────────────┐ ┌─────────────┐ ┌───────────────┐   │    │
│  │  │ SectorsPage  │ │GlossaryPage │ │WatchlistPage  │   │    │
│  │  └──────────────┘ └─────────────┘ └───────────────┘   │    │
│  │  Widgets: MarketTicker, AIAssistantFAB, SearchBar,      │    │
│  │  AIExplanation, SectorChart, GlossaryTooltip           │    │
│  └──────────────────────────────┬──────────────────────────┘    │
└─────────────────────────────────┼───────────────────────────────┘
                                  │ HTTP (Vite Proxy → :3001)
┌─────────────────────────────────┼───────────────────────────────┐
│                    NODE.JS EXPRESS BACKEND (:3001)               │
│  ┌──────────────────────────────▼──────────────────────────┐    │
│  │  Express (ESM) │ Helmet │ CORS │ Rate Limiter │ Zod     │    │
│  └─────────────────────────────────────────────────────────┘    │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Controllers (Sequential Execution & Retry Backoff)     │     │
│  │  - stockController.js (Live Quotes, Indices, News)     │     │
│  │  - explainController.js (Groq LLM explanation)          │     │
│  │  - watchlistController.js (Watchlist CRUD)              │     │
│  └────────────────────────────────────────────────────────┘     │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  Services Layer                                        │     │
│  │  ┌──────────────────┐ ┌──────────────────┐ ┌─────────┐ │     │
│  │  │ Yahoo Finance v4 │ │ Finnhub Fallback │ │ Groq AI │ │     │
│  │  └──────────────────┘ └──────────────────┘ └─────────┘ │     │
│  │  ┌──────────────────┐ ┌──────────────────┐             │     │
│  │  │ Cache Service    │ │ Sector Service   │             │     │
│  │  └──────────────────┘ └──────────────────┘             │     │
│  └────────────────────────────────────────────────────────┘     │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  SQLite Database (better-sqlite3)                      │     │
│  │  Tables: watchlist, explanation_cache, glossary...     │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
Stock/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── index.js          # App port & configuration settings
│   │   ├── db/
│   │   │   └── schema.js         # SQLite Database Schema, seeds
│   │   ├── routes/
│   │   │   ├── stock.js          # Live stock, indices, explain, chat
│   │   │   ├── funds.js          # Mutual fund lookup routes
│   │   │   ├── sectors.js        # Sector performance details
│   │   │   └── watchlists.js     # Watchlist management routes
│   │   ├── services/
│   │   │   ├── yahooFinanceService.js  # Yahoo Finance v4 wrapper with retries & fallback
│   │   │   ├── groqService.js          # Groq LLM chatbot & explanation service
│   │   │   ├── cacheService.js         # TTL Caching configurations
│   │   │   ├── sectorService.js        # Compute sector performance ratios
│   │   │   └── mfapiService.js         # Indian Mutual Funds API crawler
│   │   ├── controllers/
│   │   │   └── ...               # Route Controllers (Sequential Execution)
│   │   └── index.js              # Express app entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/           # Navbar, Sidebar, MarketTicker
│   │   │   ├── Stock/            # StockHeader, MetricCard, SectorComparisonChart, AIExplanation
│   │   │   ├── UI/               # AIAssistantFAB, Badge, SkeletonLoader, EmptyState
│   │   │   └── Search/           # Autocomplete SearchBar
│   │   ├── pages/
│   │   │   └── ...               # React Router page components
│   │   ├── lib/
│   │   │   └── api.ts            # Frontend client API hooks (Axios)
│   │   ├── types/
│   │   │   └── index.ts          # Type safety interfaces
│   │   ├── index.css             # Base & Utility styles + light theme overrides
│   │   └── main.tsx              # React mounting root
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── tsconfig.json
├── setup.md
└── README.md
```

---

## 🔌 API Reference

### Stock & Market Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/stock/:symbol` | Full stock metrics, daily ratios, and sector comparison |
| `GET` | `/api/compare?symbols=TCS.NS,INFY.NS` | Compare side-by-side up to 4 stocks |
| `POST` | `/api/compare/explain` | Generate side-by-side AI explanation of compared stocks |
| `GET` | `/api/search?q=tata` | Autocomplete search for NSE/BSE/Global stocks |
| `GET` | `/api/market-data` | Aggregates Nifty 50, Sensex, Fear/Greed, gainers/losers, trending, and news |
| `POST` | `/api/explain` | Generate AI stock explanation `{ symbol, force_refresh? }` |
| `POST` | `/api/chat` | AI chatbot text endpoint `{ message, history[] }` |

### User Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Signup a new user account `{ email, password, username }` |
| `POST` | `/api/auth/login` | Login user account `{ email, password }` |
| `GET` | `/api/auth/me` | Retrieve currently authenticated user context (JWT Bearer Token required) |

### Mutual Funds & Watchlists
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/funds/top` | Get curated top performing mutual funds |
| `GET` | `/api/funds/search?q=groww` | Search mutual funds |
| `GET` | `/api/funds/:code` | Fund description and historical NAV |
| `GET` | `/api/watchlists` | Get all watchlists |
| `POST` | `/api/watchlists` | Create watchlist `{ name, symbols[] }` |
| `DELETE` | `/api/watchlists/:id` | Delete watchlist |
| `GET` | `/api/watchlists/:id/stocks` | Get live stock quotes for watchlist items |

---

## 🧠 AI Chat & Explanation Specifications

*   **Model**: `llama-3.3-70b-versatile` (Groq SDK)
*   **Temperature**: `0.3` (factual, analytical constraints)
*   **Prompt Strategy**: Factual groundings only. Generates explanations and answers conversational queries using historical context without hallucinations.
*   **Cache Duration**: AI explanations cache in SQLite for 24 hours to reduce token cost.

---

## 🔑 Environment Variables

Create a `backend/.env` file with:
```env
# Required
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Optional (Enables transparent failover fallback for Yahoo Finance)
FINNHUB_API_KEY=fnh_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Defaults
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

## 📄 License
MIT

*Disclaimer: This tool is for research purposes. Always cross-reference financial metrics before making investment decisions.*
