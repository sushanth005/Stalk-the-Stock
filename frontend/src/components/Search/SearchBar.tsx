import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, Command } from 'lucide-react';
import { useDebounce } from '../../hooks/useStock';
import { searchStocks } from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

const placeholders = [
  "Search Tata Motors...",
  "Compare HDFC and ICICI...",
  "Analyse Reliance...",
  "Find undervalued stocks...",
];

export default function SearchBar({ 
  variant = 'default', 
  onSelect 
}: { 
  variant?: 'default' | 'hero';
  onSelect?: (symbol: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        inputRef.current?.blur();
        setFocused(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let interval: any;
    if (!focused && !query) {
      interval = setInterval(() => {
        setPlaceholderIdx((prev) => (prev + 1) % placeholders.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [focused, query]);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await searchStocks(debouncedQuery);
        setResults(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [debouncedQuery]);

  const handleSelect = (symbol: string) => {
    setQuery('');
    setFocused(false);
    inputRef.current?.blur();
    if (onSelect) {
      onSelect(symbol);
    } else {
      navigate(`/stock/${symbol}`);
    }
  };

  return (
    <div className="relative w-full z-50">
      <div 
        className={`relative flex items-center w-full transition-all duration-300 rounded-xl overflow-hidden backdrop-blur-md ${
          focused 
            ? 'shadow-[0_0_0_2px_rgba(57,181,73,0.5)] border-transparent shadow-glow' 
            : 'border border-accent-green/20 hover:border-accent-green/40'
        } ${variant === 'hero' ? 'bg-tv-panel/80' : 'bg-tv-panel/50'}`}
      >
        <Search className={`absolute left-4 w-4 h-4 transition-colors ${focused ? 'text-accent-green' : 'text-accent-green/70'}`} />
        
        {/* Animated Placeholder Layer */}
        {!query && (
          <div className="absolute left-10 right-12 flex items-center h-full pointer-events-none overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.span
                key={placeholderIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-tv-secondary text-sm truncate"
              >
                {placeholders[placeholderIdx]}
              </motion.span>
            </AnimatePresence>
          </div>
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          className={`w-full bg-transparent text-sm py-3 pl-10 pr-14 outline-none relative z-10 placeholder-transparent ${variant === 'hero' ? 'text-tv-primary' : 'text-tv-primary'}`}
        />
        
        <div className="absolute right-3 flex items-center z-10">
          {loading ? (
            <Loader2 className="w-4 h-4 text-accent-green animate-spin" />
          ) : (
            <div className={`hidden sm:flex items-center gap-1 border rounded-md px-1.5 py-0.5 text-xs ${variant === 'hero' ? 'bg-tv-secondary/10 border-tv-secondary/20 text-tv-secondary' : 'bg-tv-secondary/10 border-tv-secondary/20 text-tv-secondary'}`}>
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {focused && (query || results.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="absolute top-full mt-2 w-full bg-tv-panel/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-[100] max-h-96 overflow-y-auto"
          >
            {results.length > 0 ? (
              <div className="py-2">
                {results.map((result, idx) => (
                  <motion.button
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    key={result.symbol}
                    onClick={() => handleSelect(result.symbol)}
                    className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <div className="font-semibold text-tv-primary group-hover:text-accent-light transition-colors">{result.symbol}</div>
                      <div className="text-xs text-tv-secondary truncate max-w-[200px]">{result.name}</div>
                    </div>
                    <span className="text-[10px] uppercase bg-white/5 border border-white/10 text-tv-secondary px-2 py-1 rounded-md">
                      {result.exchange}
                    </span>
                  </motion.button>
                ))}
              </div>
            ) : query && !loading ? (
              <div className="p-6 text-sm text-tv-secondary text-center">No results found for "{query}"</div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
