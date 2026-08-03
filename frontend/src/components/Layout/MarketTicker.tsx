import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getMarketData } from '../../lib/api';

const fallbackTickerData = [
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
  const [marketData, setMarketData] = useState<any>(null);

  useEffect(() => {
    const fetchTickerData = async () => {
      try {
        const data = await getMarketData();
        setMarketData(data);
      } catch (err) {
        console.error('Failed to fetch ticker data:', err);
      }
    };
    fetchTickerData();
    const interval = setInterval(fetchTickerData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const getTickerItems = () => {
    if (!marketData) return fallbackTickerData;
    
    const items = [];
    if (marketData.nifty) {
      items.push({ 
        symbol: 'NIFTY 50', 
        price: marketData.nifty.price, 
        change: parseFloat(marketData.nifty.change.toFixed(2)) 
      });
    }
    if (marketData.sensex) {
      items.push({ 
        symbol: 'SENSEX', 
        price: marketData.sensex.price, 
        change: parseFloat(marketData.sensex.change.toFixed(2)) 
      });
    }
    if (marketData.trending) {
      marketData.trending.forEach((s: any) => {
        items.push({
          symbol: s.symbol.split('.')[0],
          price: s.price,
          change: s.change
        });
      });
    }
    return items.length > 0 ? items : fallbackTickerData;
  };

  const tickerItems = getTickerItems();
  // Triple items list for smooth loop spacing
  const items = [...tickerItems, ...tickerItems, ...tickerItems];

  return (
    <div className="w-full max-w-full bg-tv-panel/80 backdrop-blur-md border-b border-accent-green/15 overflow-hidden overflow-x-hidden flex whitespace-nowrap py-2 sticky top-16 z-40">
      <motion.div
        className="flex gap-10 items-center pl-10 animate-marquee"
        animate={{ x: [0, -1500] }}
        transition={{ ease: "linear", duration: 35, repeat: Infinity }}
      >
        {items.map((item, idx) => {
          const isPositive = item.change >= 0;
          return (
            <div key={`${item.symbol}-${idx}`} className="flex items-center gap-2 font-mono text-sm group cursor-pointer transition-colors hover:text-accent-green">
              <span className="text-tv-secondary group-hover:text-tv-primary transition-colors">{item.symbol}</span>
              <span className="text-tv-primary font-semibold">₹{item.price.toFixed(2)}</span>
              <span className={`flex items-center text-xs font-bold ${isPositive ? 'text-positive' : 'text-negative'}`}>
                {isPositive ? '▲' : '▼'} {Math.abs(item.change).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
