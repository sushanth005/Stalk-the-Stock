import axios from 'axios';
import { Stock, MutualFund, SectorBenchmark, GlossaryTerm, Watchlist, ApiResponse } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const getStock = async (symbol: string): Promise<Stock> => {
  const res = await api.get<ApiResponse<Stock>>(`/stock/${symbol}`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const compareStocks = async (symbols: string[]): Promise<Stock[]> => {
  const res = await api.get<ApiResponse<Stock[]>>(`/compare?symbols=${symbols.join(',')}`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const explainStock = async (symbol: string, forceRefresh = false): Promise<string> => {
  const res = await api.post<ApiResponse<any>>(`/explain`, { symbol, force_refresh: forceRefresh });
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data.explanation;
};

export const explainComparison = async (symbols: string[]): Promise<string> => {
  const res = await api.post<ApiResponse<any>>(`/compare/explain`, { symbols });
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data.analysis;
};

export const searchFunds = async (query: string): Promise<MutualFund[]> => {
  const res = await api.get<ApiResponse<MutualFund[]>>(`/funds/search?q=${encodeURIComponent(query)}`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getFund = async (code: string): Promise<MutualFund> => {
  const res = await api.get<ApiResponse<MutualFund>>(`/funds/${code}`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getTopFunds = async (): Promise<MutualFund[]> => {
  const res = await api.get<ApiResponse<MutualFund[]>>(`/funds/top`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getSectors = async (): Promise<any[]> => {
  const res = await api.get<ApiResponse<any[]>>(`/sectors`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getSectorDetail = async (sector: string): Promise<any> => {
  const res = await api.get<ApiResponse<any>>(`/sectors/${encodeURIComponent(sector)}`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getGlossary = async (): Promise<GlossaryTerm[]> => {
  const res = await api.get<ApiResponse<GlossaryTerm[]>>(`/glossary`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const explainGlossary = async (term: string): Promise<GlossaryTerm> => {
  const res = await api.post<ApiResponse<GlossaryTerm>>(`/glossary/explain`, { term });
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getWatchlists = async (): Promise<Watchlist[]> => {
  const res = await api.get<ApiResponse<Watchlist[]>>(`/watchlists`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const createWatchlist = async (name: string, symbols: string[]): Promise<Watchlist> => {
  const res = await api.post<ApiResponse<Watchlist>>(`/watchlists`, { name, symbols });
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const updateWatchlist = async (id: number, data: Partial<Watchlist>): Promise<Watchlist> => {
  const res = await api.put<ApiResponse<Watchlist>>(`/watchlists/${id}`, data);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const deleteWatchlist = async (id: number): Promise<void> => {
  await api.delete<ApiResponse<void>>(`/watchlists/${id}`);
};

export const getWatchlistStocks = async (id: number): Promise<Stock[]> => {
  const res = await api.get<ApiResponse<Stock[]>>(`/watchlists/${id}/stocks`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const searchStocks = async (query: string): Promise<any[]> => {
  const res = await api.get<ApiResponse<any[]>>(`/search?q=${encodeURIComponent(query)}`);
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const getMarketData = async (): Promise<any> => {
  const res = await api.get<ApiResponse<any>>('/market-data');
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data;
};

export const sendChatMessage = async (message: string, history: any[]): Promise<string> => {
  const res = await api.post<ApiResponse<{ response: string }>>('/chat', { message, history });
  if (!res.data.success) throw new Error(res.data.error);
  return res.data.data.response;
};
