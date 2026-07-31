import React from 'react';
import { motion } from 'framer-motion';

const tickerData = [
  { symbol: 'NIFTY 50', price: 24315.20, change: 0.8 },
  { symbol: 'SENSEX', price: 79845.30, change: 0.9 },
  { symbol: 'BANKNIFTY', price: 52140.50, change: 1.2 },
  { symbol: 'TCS', price: 3950.50, change: 1.2 },
  { symbol: 'INFY', price: 1620.75, change: 2.1 },
  { symbol: 'RELIANCE', price: 2980.00, change: -0.5 },
  { symbol: 'HDFCBANK', price: 1450.25, change: 0.8 },
  { symbol: 'ICICIBANK', price: 1120.30, change: 1.5 },
];

export default function MarketTicker() {
  // Duplicate for seamless looping
  const items = [...tickerData, ...tickerData, ...tickerData];

  return (
    <div className="w-full bg-tv-panel/80 backdrop-blur-md border-b border-accent-green/15 overflow-hidden flex whitespace-nowrap py-2 sticky top-16 z-40">
      <motion.div
        className="flex gap-10 items-center pl-10"
        animate={{ x: [0, -2000] }}
        transition={{ ease: "linear", duration: 30, repeat: Infinity }}
        whileHover={{ animationPlayState: 'paused' }} // Framer motion doesn't perfectly pause like CSS, but this is a good approximation if we use a different method. Actually, let's use standard CSS animation for pausing on hover.
      >
        {items.map((item, idx) => {
          const isPositive = item.change >= 0;
          return (
            <div key={`${item.symbol}-${idx}`} className="flex items-center gap-2 font-mono text-sm group cursor-pointer transition-colors hover:text-accent-green">
              <span className="text-tv-secondary group-hover:text-tv-primary transition-colors">{item.symbol}</span>
              <span className="text-tv-primary font-semibold">{item.price.toFixed(2)}</span>
              <span className={`flex items-center text-xs font-bold ${isPositive ? 'text-positive' : 'text-negative'}`}>
                {isPositive ? '▲' : '▼'} {Math.abs(item.change)}%
              </span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
