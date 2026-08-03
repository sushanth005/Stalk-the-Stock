import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { config } from '../config/index.js';

let dbInstance = null;

export function initializeDb() {
  const dbDir = path.dirname(config.db.path);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(config.db.path);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      symbol TEXT PRIMARY KEY,
      name TEXT,
      sector TEXT,
      industry TEXT,
      exchange TEXT,
      market_cap REAL,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS financials (
      symbol TEXT PRIMARY KEY,
      pe REAL,
      roce REAL,
      roe REAL,
      debt_equity REAL,
      ebitda_margin REAL,
      npm REAL,
      nim REAL,
      npa REAL,
      book_value REAL,
      dividend_yield REAL,
      raw_json TEXT,
      updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS prices (
      symbol TEXT PRIMARY KEY,
      price REAL,
      change_pct REAL,
      change_abs REAL,
      volume INTEGER,
      week52_high REAL,
      week52_low REAL,
      updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS sector_benchmarks (
      sector TEXT,
      key_ratio TEXT,
      healthy_min REAL,
      healthy_max REAL,
      notes TEXT,
      PRIMARY KEY(sector, key_ratio)
    );

    CREATE TABLE IF NOT EXISTS glossary (
      term TEXT PRIMARY KEY,
      short_explanation TEXT,
      full_explanation TEXT,
      example TEXT
    );

    CREATE TABLE IF NOT EXISTS mutual_funds (
      scheme_code TEXT PRIMARY KEY,
      name TEXT,
      category TEXT,
      subcategory TEXT,
      risk TEXT,
      returns_1y REAL,
      returns_3y REAL,
      returns_5y REAL,
      nav REAL,
      aum REAL,
      fund_house TEXT,
      min_sip REAL
    );

    CREATE TABLE IF NOT EXISTS explanations_cache (
      symbol TEXT PRIMARY KEY,
      explanation TEXT,
      created_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS watchlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT,
      symbols TEXT,
      created_at INTEGER,
      updated_at INTEGER,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      username TEXT,
      created_at INTEGER
    );
  `);

  // Migrate existing databases if user_id column is missing
  try {
    db.prepare('ALTER TABLE watchlists ADD COLUMN user_id INTEGER').run();
  } catch (err) {
    // Column already exists or table doesn't exist
  }

  dbInstance = db;
  return db;
}

export function seedDb(db) {
  const insertBenchmark = db.prepare('INSERT OR IGNORE INTO sector_benchmarks (sector, key_ratio, healthy_min, healthy_max, notes) VALUES (?, ?, ?, ?, ?)');
  const benchmarks = [
    ['IT Services', 'pe', 20, 35, 'IT normally commands higher PE due to asset-light model'],
    ['IT Services', 'roce', 25, 45, 'High ROCE expected for IT'],
    ['IT Services', 'roe', 20, 40, 'High ROE expected'],
    ['IT Services', 'debt_equity', 0, 0.3, 'Usually debt free'],
    ['IT Services', 'ebitda_margin', 20, 35, 'Strong margins'],
    ['Banking & NBFC', 'pe', 10, 25, 'Lower PE than other sectors'],
    ['Banking & NBFC', 'roce', 8, 18, 'ROCE is typically lower'],
    ['Banking & NBFC', 'roe', 12, 20, 'Moderate ROE'],
    ['Banking & NBFC', 'debt_equity', 6, 12, 'High debt is normal for banks'],
    ['Banking & NBFC', 'nim', 2.5, 5, 'Net Interest Margin'],
    ['FMCG', 'pe', 35, 65, 'Premium valuation due to steady cash flows'],
    ['FMCG', 'roce', 30, 60, 'Very high ROCE'],
    ['FMCG', 'roe', 25, 50, 'High ROE'],
    ['FMCG', 'debt_equity', 0, 0.5, 'Low debt'],
    ['FMCG', 'ebitda_margin', 15, 25, 'Decent margins'],
    ['Pharma', 'pe', 20, 40, 'Moderate to high PE'],
    ['Pharma', 'roce', 15, 30, 'Good ROCE'],
    ['Pharma', 'roe', 12, 25, 'Good ROE'],
    ['Pharma', 'debt_equity', 0, 0.8, 'Manageable debt'],
    ['Pharma', 'ebitda_margin', 18, 30, 'High margins due to patents'],
    ['Manufacturing', 'pe', 15, 30, 'Cyclical valuations'],
    ['Manufacturing', 'roce', 12, 25, 'Capital intensive'],
    ['Manufacturing', 'roe', 10, 20, 'Moderate ROE'],
    ['Manufacturing', 'debt_equity', 0.5, 2, 'Higher debt is acceptable'],
    ['Manufacturing', 'ebitda_margin', 10, 20, 'Moderate margins']
  ];
  
  db.transaction(() => {
    for (const b of benchmarks) insertBenchmark.run(b);
  })();

  const insertGlossary = db.prepare('INSERT OR IGNORE INTO glossary (term, short_explanation, full_explanation, example) VALUES (?, ?, ?, ?)');
  const glossary = [
    ['P/E Ratio', 'Price to Earnings ratio measures if a stock is cheap or expensive.', 'It compares the company stock price to its earnings per share. A lower P/E might mean the stock is undervalued.', 'If a stock price is 100 and it earns 10 per share, P/E is 10.'],
    ['ROCE', 'Return on Capital Employed shows how efficiently a company uses its capital.', 'It indicates how well a company is generating profits from its capital. Higher is better.', 'A ROCE of 20% means the company generates 20 for every 100 of capital.'],
    ['ROE', 'Return on Equity measures profitability relative to shareholders equity.', 'Shows how much profit a company generates with the money shareholders have invested.', 'An ROE of 15% is generally considered good.'],
    ['EBITDA Margin', 'Operating profitability as a percentage of its total revenue.', 'Shows how much operating cash is generated for each dollar of revenue earned.', 'A 20% EBITDA margin means 20 cents of operating profit for every dollar of revenue.'],
    ['Promoter Pledge', 'Percentage of shares promoters have kept as collateral for loans.', 'High pledge is risky as falling stock prices can trigger margin calls and forced selling.', '0% pledge is ideal. Anything above 25% is a red flag.'],
    ['Debt-to-Equity', 'Compares total debt to shareholders equity.', 'Shows how much a company is financing its operations through debt versus wholly-owned funds.', 'D/E of 1 means debt equals equity. Lower is usually safer (except for banks).'],
    ['NIM', 'Net Interest Margin, key for banks. Difference between interest earned and interest paid.', 'A key profitability metric for financial institutions.', 'A NIM of 3-4% is typical for healthy Indian banks.'],
    ['NPA', 'Non-Performing Assets, loans that are in default or arrears.', 'High NPAs indicate poor asset quality and risk for a bank.', 'Gross NPA below 3% is considered manageable.'],
    ['Book Value', 'Net value of a company assets minus its liabilities.', 'What shareholders would get if the company was liquidated.', 'Stock trading below book value (P/B < 1) might be undervalued.'],
    ['Dividend Yield', 'How much a company pays out in dividends each year relative to its stock price.', 'Good for passive income. Very high yield might indicate a falling stock price or unsustainable dividend.', 'A 3-5% yield is considered strong.']
  ];
  
  db.transaction(() => {
    for (const g of glossary) insertGlossary.run(g);
  })();

  const insertFund = db.prepare('INSERT OR IGNORE INTO mutual_funds (scheme_code, name, category, subcategory, risk, returns_1y, returns_3y, returns_5y, nav, aum, fund_house, min_sip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const funds = [
    ['120503', 'SBI Bluechip Fund', 'Equity', 'Large Cap', 'Very High', 15.2, 18.5, 16.4, 85.4, 45000, 'SBI Mutual Fund', 500],
    ['119062', 'HDFC Mid-Cap Opportunities Fund', 'Equity', 'Mid Cap', 'Very High', 28.4, 25.1, 22.3, 142.5, 52000, 'HDFC Mutual Fund', 500],
    ['125494', 'Nippon India Small Cap Fund', 'Equity', 'Small Cap', 'Very High', 35.6, 32.4, 28.1, 165.2, 41000, 'Nippon India Mutual Fund', 100],
    ['112248', 'Axis Long Term Equity Fund', 'Equity', 'ELSS', 'Very High', 18.5, 16.2, 15.8, 95.2, 32000, 'Axis Mutual Fund', 500],
    ['118834', 'ICICI Prudential Corporate Bond Fund', 'Debt', 'Corporate Bond', 'Moderate', 7.5, 6.8, 7.2, 45.6, 25000, 'ICICI Prudential Mutual Fund', 100],
    ['101372', 'Parag Parikh Flexi Cap Fund', 'Equity', 'Flexi Cap', 'Very High', 22.1, 21.5, 20.2, 75.8, 48000, 'PPFAS Mutual Fund', 1000],
    ['118272', 'Kotak Emerging Equity Fund', 'Equity', 'Mid Cap', 'Very High', 26.5, 24.2, 21.8, 112.4, 34000, 'Kotak Mutual Fund', 500],
    ['103235', 'Mirae Asset Large Cap Fund', 'Equity', 'Large Cap', 'Very High', 16.4, 15.8, 14.9, 98.5, 38000, 'Mirae Asset Mutual Fund', 1000],
    ['125354', 'Quant Active Fund', 'Equity', 'Multi Cap', 'Very High', 31.2, 29.5, 26.4, 65.2, 15000, 'Quant Mutual Fund', 1000],
    ['108573', 'SBI Liquid Fund', 'Debt', 'Liquid', 'Low', 6.8, 5.5, 5.2, 3542.1, 85000, 'SBI Mutual Fund', 500],
    ['118989', 'HDFC Small Cap Fund', 'Equity', 'Small Cap', 'Very High', 32.5, 28.4, 24.5, 125.6, 28000, 'HDFC Mutual Fund', 500],
    ['118778', 'ICICI Prudential Bluechip Fund', 'Equity', 'Large Cap', 'Very High', 15.8, 17.2, 15.5, 92.4, 42000, 'ICICI Prudential Mutual Fund', 100],
    ['100373', 'DSP Midcap Fund', 'Equity', 'Mid Cap', 'Very High', 24.5, 22.1, 19.8, 115.2, 18000, 'DSP Mutual Fund', 500],
    ['120716', 'Axis Bluechip Fund', 'Equity', 'Large Cap', 'Very High', 14.5, 15.2, 14.8, 65.4, 35000, 'Axis Mutual Fund', 500],
    ['119800', 'SBI Focused Equity Fund', 'Equity', 'Focused', 'Very High', 20.5, 19.2, 18.5, 325.4, 31000, 'SBI Mutual Fund', 500]
  ];

  db.transaction(() => {
    for (const f of funds) insertFund.run(f);
  })();

  const insertCompany = db.prepare('INSERT OR IGNORE INTO companies (symbol, name, sector, industry, exchange, market_cap, description) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const companies = [
    // IT Services
    ['TCS.NS', 'Tata Consultancy Services Ltd', 'IT Services', 'Information Technology', 'NSE', 14500000000000, 'Tata Consultancy Services is an IT services, consulting and business solutions organization.'],
    ['INFY.NS', 'Infosys Ltd', 'IT Services', 'Information Technology', 'NSE', 6800000000000, 'Infosys Limited is a digital services and consulting company.'],
    ['WIPRO.NS', 'Wipro Ltd', 'IT Services', 'Information Technology', 'NSE', 2500000000000, 'Wipro Limited is a leading technology services and consulting company.'],
    ['HCLTECH.NS', 'HCL Technologies Ltd', 'IT Services', 'Information Technology', 'NSE', 4000000000000, 'HCL Technologies is a leading global technology company.'],
    ['TECHM.NS', 'Tech Mahindra Ltd', 'IT Services', 'Information Technology', 'NSE', 1200000000000, 'Tech Mahindra offers innovative and customer-centric digital experiences.'],

    // Banking & NBFC
    ['HDFCBANK.NS', 'HDFC Bank Ltd', 'Banking & NBFC', 'Banking', 'NSE', 11000000000000, 'HDFC Bank is one of India\'s leading private sector banks.'],
    ['ICICIBANK.NS', 'ICICI Bank Ltd', 'Banking & NBFC', 'Banking', 'NSE', 7500000000000, 'ICICI Bank is a leading private sector bank in India.'],
    ['SBIN.NS', 'State Bank of India', 'Banking & NBFC', 'Banking', 'NSE', 6500000000000, 'State Bank of India is a fortune 500 bank.'],
    ['KOTAKBANK.NS', 'Kotak Mahindra Bank Ltd', 'Banking & NBFC', 'Banking', 'NSE', 3500000000000, 'Kotak Mahindra Bank is one of India\'s premier financial institutions.'],
    ['BAJFINANCE.NS', 'Bajaj Finance Ltd', 'Banking & NBFC', 'NBFC', 'NSE', 4500000000000, 'Bajaj Finance is a leading non-banking financial company.'],

    // FMCG
    ['ITC.NS', 'ITC Ltd', 'FMCG', 'Consumer Goods', 'NSE', 5000000000000, 'ITC is one of India\'s foremost private sector companies.'],
    ['HINDUNILVR.NS', 'Hindustan Unilever Ltd', 'FMCG', 'Consumer Goods', 'NSE', 5500000000000, 'Hindustan Unilever is India\'s largest Fast Moving Consumer Goods company.'],
    ['NESTLEIND.NS', 'Nestle India Ltd', 'FMCG', 'Consumer Goods', 'NSE', 2400000000000, 'Nestle India is a subsidiary of Nestle S.A.'],
    ['BRITANNIA.NS', 'Britannia Industries Ltd', 'FMCG', 'Consumer Goods', 'NSE', 1200000000000, 'Britannia Industries is one of India\'s leading food companies.'],
    ['DABUR.NS', 'Dabur India Ltd', 'FMCG', 'Consumer Goods', 'NSE', 950000000000, 'Dabur India is one of the leading FMCG companies in India.'],

    // Pharma
    ['SUNPHARMA.NS', 'Sun Pharmaceutical Industries Ltd', 'Pharma', 'Pharmaceuticals', 'NSE', 3600000000000, 'Sun Pharma is the fourth largest specialty generic pharmaceutical company.'],
    ['CIPLA.NS', 'Cipla Ltd', 'Pharma', 'Pharmaceuticals', 'NSE', 1100000000000, 'Cipla is a global pharmaceutical company.'],
    ['DRREDDY.NS', 'Dr. Reddy\'s Laboratories Ltd', 'Pharma', 'Pharmaceuticals', 'NSE', 950000000000, 'Dr. Reddy\'s is an integrated global pharmaceutical company.'],
    ['DIVISLAB.NS', 'Divi\'s Laboratories Ltd', 'Pharma', 'Pharmaceuticals', 'NSE', 1000000000000, 'Divi\'s Laboratories is a manufacturer of active pharmaceutical ingredients.'],
    ['TORNTPHARM.NS', 'Torrent Pharmaceuticals Ltd', 'Pharma', 'Pharmaceuticals', 'NSE', 750000000000, 'Torrent Pharma is a leading Indian pharmaceutical company.'],

    // Manufacturing
    ['TATAMOTORS.NS', 'Tata Motors Ltd', 'Manufacturing', 'Automobiles', 'NSE', 3500000000000, 'Tata Motors is a leading global automobile manufacturer.'],
    ['RELIANCE.NS', 'Reliance Industries Ltd', 'Manufacturing', 'Conglomerate', 'NSE', 20000000000000, 'Reliance Industries is India\'s largest private sector company.'],
    ['LT.NS', 'Larsen & Toubro Ltd', 'Manufacturing', 'Infrastructure', 'NSE', 4800000000000, 'Larsen & Toubro is a major technology, engineering, construction manufacturing.'],
    ['MARUTI.NS', 'Maruti Suzuki India Ltd', 'Manufacturing', 'Automobiles', 'NSE', 3200000000000, 'Maruti Suzuki is the leading passenger car manufacturer in India.'],
    ['M&M.NS', 'Mahindra & Mahindra Ltd', 'Manufacturing', 'Automobiles', 'NSE', 2800000000000, 'Mahindra & Mahindra is a leading manufacturer of utility vehicles.']
  ];

  db.transaction(() => {
    for (const c of companies) insertCompany.run(c);
  })();
}

export function getDb() {
  if (!dbInstance) {
    throw new Error('Database not initialized');
  }
  return dbInstance;
}
