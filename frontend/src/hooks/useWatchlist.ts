import { useState, useEffect, useCallback } from 'react';
import { getWatchlists, createWatchlist as apiCreateWatchlist, deleteWatchlist as apiDeleteWatchlist, updateWatchlist, getWatchlistStocks } from '../lib/api';
import { Watchlist, Stock } from '../types';

export function useWatchlists() {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWatchlists = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setWatchlists([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await getWatchlists();
      setWatchlists(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch watchlists');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlists();
  }, [fetchWatchlists]);

  const addSymbol = async (watchlistId: number, symbol: string) => {
    const list = watchlists.find(w => w.id === watchlistId);
    if (!list) return;
    if (list.symbols.includes(symbol)) return;
    try {
      const updated = await updateWatchlist(watchlistId, { symbols: [...list.symbols, symbol] });
      setWatchlists(prev => prev.map(w => w.id === watchlistId ? updated : w));
    } catch (err: any) {
      console.error(err);
    }
  };

  const removeSymbol = async (watchlistId: number, symbol: string) => {
    const list = watchlists.find(w => w.id === watchlistId);
    if (!list) return;
    try {
      const updated = await updateWatchlist(watchlistId, { symbols: list.symbols.filter(s => s !== symbol) });
      setWatchlists(prev => prev.map(w => w.id === watchlistId ? updated : w));
    } catch (err: any) {
      console.error(err);
    }
  };

  const createWatchlist = async (name: string, symbols: string[] = []) => {
    try {
      const newList = await apiCreateWatchlist(name, symbols);
      setWatchlists(prev => [...prev, newList]);
      return newList;
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  const deleteWatchlist = async (id: number) => {
    try {
      await apiDeleteWatchlist(id);
      setWatchlists(prev => prev.filter(w => w.id !== id));
    } catch (err: any) {
      console.error(err);
      throw err;
    }
  };

  return { watchlists, loading, error, refetch: fetchWatchlists, addSymbol, removeSymbol, createWatchlist, deleteWatchlist };
}

export function useWatchlistStocks(id: number | null) {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStocks = useCallback(async () => {
    if (id === null) {
      setStocks([]);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await getWatchlistStocks(id);
      setStocks(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch watchlist stocks');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  return { stocks, loading, error, refetch: fetchStocks };
}
