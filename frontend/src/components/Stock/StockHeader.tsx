import React, { useState } from 'react';
import { Stock } from '../../types';
import Badge from '../UI/Badge';
import { Bookmark, Share2, Check, Plus, Loader2 } from 'lucide-react';
import CountUp from 'react-countup';
import { motion, AnimatePresence } from 'framer-motion';
import { useWatchlists } from '../../hooks/useWatchlist';
import { useAuth } from '../../context/AuthContext';

interface StockHeaderProps {
  stock: Stock;
}

export default function StockHeader({ stock }: StockHeaderProps) {
  const isPositive = stock.change_pct >= 0;
  const { isAuthenticated } = useAuth();
  const { watchlists, loading: watchlistsLoading, addSymbol, removeSymbol, createWatchlist } = useWatchlists();
  
  const [showWatchlistMenu, setShowWatchlistMenu] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleToggleWatchlist = async (watchlistId: number, isMember: boolean) => {
    try {
      if (isMember) {
        await removeSymbol(watchlistId, stock.symbol);
      } else {
        await addSymbol(watchlistId, stock.symbol);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateWatchlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    setCreating(true);
    try {
      // Create watchlist and automatically add current symbol
      await createWatchlist(newListName.trim(), [stock.symbol]);
      setNewListName('');
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  // Check if stock is in any watchlist
  const isInAnyWatchlist = watchlists.some(w => w.symbols.includes(stock.symbol));

  return (
    <div className="card p-6 mb-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 relative z-10">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl md:text-4xl font-extrabold text-tv-primary tracking-tight">{stock.name}</h1>
            <Badge variant="default" className="text-sm bg-accent-blue/10 text-accent-light border-accent-blue/20">{stock.symbol}</Badge>
            <Badge variant="info" className="text-xs uppercase">{stock.exchange}</Badge>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="sector" className="bg-purple-500/10 text-purple-400 border-purple-500/20">{stock.sector}</Badge>
            <span className="text-tv-secondary text-sm">&bull;</span>
            <span className="text-tv-secondary text-sm font-medium">{stock.industry}</span>
          </div>
        </div>

        <div className="flex items-start gap-3 relative">
          <button 
            onClick={() => setShowWatchlistMenu(!showWatchlistMenu)}
            className={`p-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all cursor-pointer ${
              isInAnyWatchlist 
                ? 'bg-accent-green text-white shadow-lg shadow-accent-green/20' 
                : 'btn-secondary hover:bg-white/10 hover:text-white'
            }`} 
            aria-label="Add to watchlist"
          >
            <Bookmark className="w-5 h-5" />
          </button>
          
          <button className="btn-secondary p-2.5 rounded-xl hover:bg-white/10 hover:text-white hover:scale-105 active:scale-95 transition-all" aria-label="Share">
            <Share2 className="w-5 h-5" />
          </button>

          {/* Watchlist dropdown menu */}
          <AnimatePresence>
            {showWatchlistMenu && (
              <>
                {/* Backdrop overlay to close menu clicking outside */}
                <div className="fixed inset-0 z-40" onClick={() => setShowWatchlistMenu(false)} />
                
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-12 w-72 card p-4.5 bg-tv-panel border border-tv-border/30 z-50 shadow-xl flex flex-col gap-3"
                >
                  <h4 className="font-bold text-xs uppercase tracking-wider text-tv-secondary">
                    Add to Watchlist
                  </h4>
                  
                  {!isAuthenticated ? (
                    <div className="text-center py-3">
                      <p className="text-xs text-tv-secondary mb-3 font-medium">Please sign in to manage watchlists.</p>
                      <p className="text-[10px] text-tv-muted font-medium">Use the "Sign In" button in the navigation bar.</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                        {watchlistsLoading ? (
                          <div className="flex justify-center py-4">
                            <Loader2 className="w-5 h-5 animate-spin text-accent-green" />
                          </div>
                        ) : watchlists.length === 0 ? (
                          <span className="text-xs text-tv-muted italic text-center py-2">No watchlists created yet.</span>
                        ) : (
                          watchlists.map(list => {
                            const isMember = list.symbols.includes(stock.symbol);
                            return (
                              <button
                                key={list.id}
                                onClick={() => handleToggleWatchlist(list.id, isMember)}
                                className="flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs font-semibold text-tv-primary hover:bg-accent-green/10 transition-colors cursor-pointer"
                              >
                                <span>{list.name}</span>
                                {isMember && <Check className="w-4 h-4 text-accent-green" />}
                              </button>
                            );
                          })
                        )}
                      </div>
                      
                      <div className="border-t border-tv-border/10 pt-3">
                        <form onSubmit={handleCreateWatchlist} className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Create new list..."
                            value={newListName}
                            onChange={e => setNewListName(e.target.value)}
                            className="flex-1 bg-tv-bg border border-tv-border/30 rounded-md px-2.5 py-1.5 text-xs outline-none focus:border-accent-green text-tv-primary"
                            disabled={creating}
                          />
                          <button
                            type="submit"
                            disabled={creating || !newListName.trim()}
                            className="bg-accent-green text-white p-1.5 rounded-md hover:bg-accent-light transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                          </button>
                        </form>
                      </div>
                    </>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-end gap-8 mt-6 relative z-10">
        <div>
          <div className="text-5xl font-black text-tv-primary mb-2 tracking-tighter flex items-baseline">
            <span className="text-2xl mr-1 text-tv-secondary">₹</span>
            <CountUp end={stock.price} decimals={2} duration={1} separator="," />
          </div>
          <div className={`flex items-center gap-2 font-semibold text-lg ${isPositive ? 'text-positive drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'text-negative drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]'}`}>
            <span>{isPositive ? '+' : ''}<CountUp end={stock.change_abs} decimals={2} duration={1.2} /></span>
            <span>({isPositive ? '+' : ''}<CountUp end={stock.change_pct} decimals={2} duration={1.2} />%)</span>
            <span className="text-tv-secondary font-medium ml-2 text-sm drop-shadow-none">Today</span>
          </div>
        </div>

        <div className="flex-1 max-w-md hidden md:block ml-8">
          <div className="flex justify-between text-xs text-tv-secondary font-semibold mb-2 uppercase tracking-wider">
            <span>52W Low: ₹{stock.week52_low.toFixed(2)}</span>
            <span>52W High: ₹{stock.week52_high.toFixed(2)}</span>
          </div>
          <div className="h-2 w-full bg-black/40 shadow-inner rounded-full overflow-hidden relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, ((stock.price - stock.week52_low) / (stock.week52_high - stock.week52_low)) * 100)}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute top-0 bottom-0 bg-accent-blue shadow-[0_0_12px_rgba(59,130,246,0.6)] rounded-full"
              style={{ 
                left: '0%', // Simplified for visual effect 
              }}
            />
          </div>
        </div>

        <div className="flex gap-8 ml-auto">
          <div>
            <div className="text-xs text-tv-secondary font-semibold mb-1 uppercase tracking-wider">Volume</div>
            <div className="font-bold text-lg text-tv-primary">
              <CountUp end={stock.volume / 1000000} decimals={2} duration={1.5} suffix="M" />
            </div>
          </div>
          <div>
            <div className="text-xs text-tv-secondary font-semibold mb-1 uppercase tracking-wider">Market Cap</div>
            <div className="font-bold text-lg text-tv-primary">
              <span className="text-sm text-tv-secondary mr-0.5">₹</span>
              <CountUp end={stock.market_cap / 10000000} decimals={2} duration={1.5} suffix="Cr" separator="," />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
