import React from 'react';
import { Stock } from '../../types';
import Badge from '../UI/Badge';
import { Bookmark, Share2 } from 'lucide-react';
import CountUp from 'react-countup';
import { motion } from 'framer-motion';

interface StockHeaderProps {
  stock: Stock;
}

export default function StockHeader({ stock }: StockHeaderProps) {
  const isPositive = stock.change_pct >= 0;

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

        <div className="flex items-start gap-3">
          <button className="btn-secondary p-2.5 rounded-xl hover:bg-white/10 hover:text-white hover:scale-105 active:scale-95 transition-all" aria-label="Add to watchlist">
            <Bookmark className="w-5 h-5" />
          </button>
          <button className="btn-secondary p-2.5 rounded-xl hover:bg-white/10 hover:text-white hover:scale-105 active:scale-95 transition-all" aria-label="Share">
            <Share2 className="w-5 h-5" />
          </button>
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
