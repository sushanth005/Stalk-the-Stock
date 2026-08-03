import React, { useState, useEffect } from 'react';
import { useWatchlists, useWatchlistStocks } from '../hooks/useWatchlist';
import { Bookmark, Plus, Trash2, Loader2, ChevronRight, ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import EmptyState from '../components/UI/EmptyState';
import { Link } from 'react-router-dom';
import Badge from '../components/UI/Badge';
import { searchStocks } from '../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function WatchlistPage() {
  const { watchlists, loading, error, addSymbol, removeSymbol, createWatchlist, deleteWatchlist } = useWatchlists();
  const [activeWatchlistId, setActiveWatchlistId] = useState<number | null>(null);
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);

  // Active watchlist detail state
  const { stocks, loading: stocksLoading, refetch: refetchStocks } = useWatchlistStocks(activeWatchlistId);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [addingSymbol, setAddingSymbol] = useState(false);

  // Table filter state
  const [filterQuery, setFilterQuery] = useState('');

  const activeWatchlist = watchlists.find(w => w.id === activeWatchlistId);

  // Debounced search for adding new stocks
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await searchStocks(searchQuery);
        setSearchResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    setCreating(true);
    try {
      await createWatchlist(newListName);
      setNewListName('');
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleSelectStockToAdd = async (symbol: string) => {
    if (!activeWatchlistId) return;
    setAddingSymbol(true);
    try {
      await addSymbol(activeWatchlistId, symbol);
      setSearchQuery('');
      setSearchResults([]);
      setShowDropdown(false);
      await refetchStocks();
    } catch (err) {
      console.error(err);
    } finally {
      setAddingSymbol(false);
    }
  };

  const handleAddSymbolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWatchlistId || !searchQuery.trim()) return;
    setAddingSymbol(true);
    try {
      const symbolFormatted = searchQuery.trim().toUpperCase();
      await addSymbol(activeWatchlistId, symbolFormatted);
      setSearchQuery('');
      setSearchResults([]);
      setShowDropdown(false);
      await refetchStocks();
    } catch (err) {
      console.error(err);
    } finally {
      setAddingSymbol(false);
    }
  };

  const handleRemoveSymbol = async (symbol: string) => {
    if (!activeWatchlistId) return;
    try {
      await removeSymbol(activeWatchlistId, symbol);
      await refetchStocks();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter stocks that are already in the watchlist
  const filteredStocks = stocks.filter((stock: any) => {
    const sQuery = filterQuery.trim().toLowerCase();
    if (!sQuery) return true;
    const matchesSymbol = stock.symbol?.toLowerCase().includes(sQuery);
    const matchesName = stock.name?.toLowerCase().includes(sQuery);
    return matchesSymbol || matchesName;
  });

  const renderActiveWatchlist = () => {
    if (!activeWatchlist) return null;

    return (
      <div className="space-y-6">
        <button 
          onClick={() => {
            setActiveWatchlistId(null);
            setFilterQuery('');
          }}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-tv-secondary hover:text-tv-primary bg-tv-panel/50 hover:bg-tv-border/50 border border-tv-border/40 rounded-lg transition-all duration-200 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to watchlists</span>
        </button>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold text-tv-primary tracking-tight">{activeWatchlist.name}</h1>
              <Badge variant="default" className="text-xs">{activeWatchlist.symbols.length} Symbols</Badge>
            </div>
            <p className="text-tv-secondary text-sm mt-1">Live price feeds and analytics for your watchlist stocks.</p>
          </div>
          
          <button
            onClick={async () => {
              if (window.confirm(`Are you sure you want to delete the watchlist "${activeWatchlist.name}"?`)) {
                await deleteWatchlist(activeWatchlist.id);
                setActiveWatchlistId(null);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-negative/10 hover:bg-negative/20 text-negative border border-negative/20 hover:border-negative/40 text-xs font-bold transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Delete Watchlist
          </button>
        </div>

        {/* Add Symbol Input with Autocomplete Suggestions */}
        <div className="card p-5 bg-tv-panel/40 border border-tv-border/30 relative">
          <h3 className="font-bold text-sm text-tv-primary mb-3">Add Stock to Watchlist</h3>
          <form onSubmit={handleAddSymbolSubmit} className="flex gap-2 max-w-md relative z-30">
            <div className="flex-1 relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search stock by name or symbol (e.g. Tata, TCS.NS)"
                className="w-full bg-tv-bg border border-tv-border rounded-lg px-4 py-2 text-sm outline-none focus:border-accent-green text-tv-primary"
                disabled={addingSymbol}
              />
              
              {/* Autocomplete dropdown suggestions */}
              <AnimatePresence>
                {showDropdown && (searchQuery || searchResults.length > 0) && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setShowDropdown(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute left-0 top-full mt-1.5 w-full bg-tv-panel/95 backdrop-blur-xl border border-tv-border/30 rounded-lg shadow-xl z-30 max-h-60 overflow-y-auto"
                    >
                      {searching ? (
                        <div className="flex items-center justify-center p-4">
                          <Loader2 className="w-5 h-5 animate-spin text-accent-green" />
                        </div>
                      ) : searchResults.length > 0 ? (
                        <div className="py-1">
                          {searchResults.map(result => (
                            <button
                              key={result.symbol}
                              type="button"
                              onClick={() => handleSelectStockToAdd(result.symbol)}
                              className="w-full text-left px-4 py-2.5 hover:bg-accent-green/10 transition-colors flex items-center justify-between text-xs cursor-pointer group"
                            >
                              <div>
                                <span className="font-bold text-tv-primary group-hover:text-accent-green transition-colors">{result.symbol}</span>
                                <span className="text-tv-secondary ml-2 truncate max-w-[120px] inline-block align-bottom">{result.name}</span>
                              </div>
                              <span className="text-[9px] uppercase bg-white/5 border border-white/10 text-tv-muted px-1.5 py-0.5 rounded">
                                {result.exchange}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : searchQuery ? (
                        <div className="p-4 text-xs text-tv-secondary text-center">No results found for "{searchQuery}"</div>
                      ) : null}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            
            <button 
              type="submit" 
              disabled={addingSymbol || !searchQuery.trim()} 
              className="btn-primary py-2 px-5 text-sm font-semibold rounded-lg cursor-pointer h-[38px] shrink-0"
            >
              {addingSymbol ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add
            </button>
          </form>
        </div>

        {/* Table Filter Search Bar */}
        {stocks.length > 0 && (
          <div className="flex justify-between items-center gap-4 relative z-10">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search stocks in this watchlist by name or symbol..."
                value={filterQuery}
                onChange={e => setFilterQuery(e.target.value)}
                className="w-full bg-tv-panel/50 border border-tv-border/20 rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-accent-green text-tv-primary"
              />
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tv-secondary/70">
                <Search className="w-4 h-4" />
              </span>
            </div>
          </div>
        )}

        {/* Stocks List Table */}
        {stocksLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-green" /></div>
        ) : stocks.length === 0 ? (
          <EmptyState 
            icon={<Bookmark className="w-8 h-8 text-tv-secondary/60" />}
            title="Empty Watchlist"
            description="Start adding stocks to this watchlist using the search form above."
          />
        ) : filteredStocks.length === 0 ? (
          <div className="p-10 text-center text-tv-secondary text-sm card bg-tv-panel/40 border border-tv-border/30">
            No matching stocks found for "{filterQuery}".
          </div>
        ) : (
          <div className="card p-6 overflow-hidden bg-tv-panel/40 border border-tv-border/30 relative z-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-tv-border/30 text-tv-secondary text-xs uppercase font-bold tracking-wider">
                    <th className="pb-4">Company</th>
                    <th className="pb-4">Price</th>
                    <th className="pb-4">Today's Change</th>
                    <th className="pb-4">52W Range</th>
                    <th className="pb-4">Volume</th>
                    <th className="pb-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-tv-border/20 text-sm">
                  {filteredStocks.map((stock: any) => {
                    if (stock.error) {
                      return (
                        <tr key={stock.symbol} className="hover:bg-white/5 transition-colors">
                          <td className="py-4 font-bold text-tv-primary">{stock.symbol}</td>
                          <td colSpan={4} className="py-4 text-xs text-negative font-medium">Failed to load: {stock.error}</td>
                          <td className="py-4 text-right">
                            <button
                              onClick={() => handleRemoveSymbol(stock.symbol)}
                              className="text-tv-secondary hover:text-negative p-1.5 transition-colors cursor-pointer"
                              title="Remove from Watchlist"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    }

                    const isPositive = stock.change_pct >= 0;
                    return (
                      <tr key={stock.symbol} className="hover:bg-white/5 transition-colors group">
                        <td className="py-4 pr-4">
                          <Link to={`/stock/${stock.symbol}`} className="flex flex-col group-hover:text-accent-green transition-colors cursor-pointer">
                            <span className="font-bold text-tv-primary flex items-center gap-1">
                              {stock.name || stock.symbol}
                              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all text-accent-green" />
                            </span>
                            <span className="text-xs text-tv-muted font-mono">{stock.symbol}</span>
                          </Link>
                        </td>
                        <td className="py-4 font-bold text-tv-primary">
                          ₹{stock.price?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-4">
                          <span className={`font-bold flex items-center gap-1 ${isPositive ? 'text-accent-green' : 'text-negative'}`}>
                            {isPositive ? '+' : ''}{stock.change_pct?.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-4 text-xs text-tv-secondary font-mono">
                          {stock.week52_low ? `₹${stock.week52_low.toFixed(1)} - ₹${stock.week52_high.toFixed(1)}` : '-'}
                        </td>
                        <td className="py-4 text-tv-primary font-medium">
                          {stock.volume ? (stock.volume / 1000000).toFixed(2) + 'M' : '-'}
                        </td>
                        <td className="py-4 text-right">
                          <button
                            onClick={() => handleRemoveSymbol(stock.symbol)}
                            className="text-tv-secondary hover:text-negative p-1.5 transition-colors cursor-pointer"
                            title="Remove from Watchlist"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 animate-fade-in">
      {activeWatchlistId !== null ? (
        renderActiveWatchlist()
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h1 className="text-3xl font-extrabold text-tv-primary tracking-tight">Watchlists</h1>
              <p className="text-tv-secondary text-sm mt-1">Track your favorite stocks and analyze their performance.</p>
            </div>
          </div>

          {/* Create Watchlist card */}
          <div className="card p-5 bg-tv-panel/40 border border-tv-border/30">
            <h3 className="font-bold text-sm text-tv-primary mb-3">Create New Watchlist</h3>
            <form onSubmit={handleCreate} className="flex gap-2 max-w-md">
              <input 
                type="text" 
                value={newListName}
                onChange={e => setNewListName(e.target.value)}
                placeholder="New watchlist name..."
                className="flex-1 bg-tv-bg border border-tv-border rounded-lg px-4 py-2 text-sm outline-none focus:border-accent-green text-tv-primary"
                disabled={creating}
              />
              <button 
                type="submit" 
                disabled={creating || !newListName.trim()} 
                className="btn-primary py-2 px-5 text-sm font-semibold rounded-lg cursor-pointer"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create
              </button>
            </form>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-green" /></div>
          ) : watchlists.length === 0 ? (
            <EmptyState 
              icon={<Bookmark className="w-8 h-8 text-tv-secondary/60" />}
              title="No Watchlists Yet"
              description="Create your first watchlist above to start tracking stocks."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {watchlists.map(list => (
                <div key={list.id} className="card flex flex-col hover:border-accent-green/30 hover:shadow-[0_0_15px_rgba(57,181,73,0.05)] transition-all group bg-tv-panel/40 border border-tv-border/30 rounded-xl">
                  <div className="p-5 border-b border-tv-border/20 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-tv-primary">{list.name}</h3>
                    <button 
                      onClick={async () => {
                        if (window.confirm(`Are you sure you want to delete the watchlist "${list.name}"?`)) {
                          await deleteWatchlist(list.id);
                        }
                      }}
                      className="text-tv-secondary hover:text-negative opacity-0 group-hover:opacity-100 transition-opacity p-1 cursor-pointer"
                      title="Delete Watchlist"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-tv-muted font-semibold mb-3 uppercase tracking-wider">
                        {list.symbols.length} symbol{list.symbols.length !== 1 ? 's' : ''}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {list.symbols.length === 0 ? (
                          <span className="text-xs text-tv-muted italic">Empty list</span>
                        ) : (
                          <>
                            {list.symbols.slice(0, 5).map(symbol => (
                              <Badge key={symbol} variant="default" className="bg-accent-green/5 text-accent-green border-accent-green/10 font-mono text-[10px]">{symbol}</Badge>
                            ))}
                            {list.symbols.length > 5 && <Badge variant="default" className="bg-accent-green/5 text-accent-green border-accent-green/10 font-mono text-[10px]">+{list.symbols.length - 5} more</Badge>}
                          </>
                        )}
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setActiveWatchlistId(list.id)}
                      className="w-full mt-4 p-3 bg-tv-panel/60 hover:bg-accent-green hover:text-white text-accent-green text-sm font-semibold flex items-center justify-center gap-1 border border-accent-green/20 hover:border-transparent transition-all rounded-lg cursor-pointer"
                    >
                      View full list <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
