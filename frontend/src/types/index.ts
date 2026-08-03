export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change_pct: number;
  change_abs: number;
  volume: number;
  week52_high: number;
  week52_low: number;
  market_cap: number;
  sector: string;
  industry: string;
  exchange: string;
  description: string;
  pe: number | null;
  roce: number | null;
  roe: number | null;
  debt_equity: number | null;
  ebitda_margin: number | null;
  npm: number | null;
  book_value: number | null;
  dividend_yield: number | null;
  forward_pe: number | null;
  eps: number | null;
  sector_comparison: SectorComparison[];
}

export interface SectorComparison {
  ratio: string;
  value: number | null;
  min: number;
  max: number;
  status: 'good' | 'warning' | 'bad' | 'neutral';
  label: string;
  notes: string;
}

export interface SectorBenchmark {
  sector: string;
  key_ratio: string;
  healthy_min: number;
  healthy_max: number;
  notes: string;
}

export interface Company {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  exchange: string;
  market_cap: number;
  description: string;
  price?: number | null;
  change_pct?: number | null;
  pe?: number | null;
  roce?: number | null;
  roe?: number | null;
  debt_equity?: number | null;
  ebitda_margin?: number | null;
}

export interface SectorOverview {
  sector: string;
  benchmarks: SectorBenchmark[];
  companies: Company[];
}

export interface GlossaryTerm {
  term: string;
  short_explanation: string;
  full_explanation: string;
  example: string;
}

export interface MutualFund {
  scheme_code: string;
  name: string;
  category: string;
  subcategory: string;
  risk: string;
  returns_1y: number;
  returns_3y: number;
  returns_5y: number;
  nav: number;
  aum: number;
  fund_house: string;
  min_sip: number;
}

export interface Watchlist {
  id: number;
  name: string;
  symbols: string[];
  created_at: number;
  updated_at: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
