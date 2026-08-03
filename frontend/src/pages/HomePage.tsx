import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TrendingUp, BarChart2, BookOpen, Layers, Activity, ArrowUpRight, ArrowDownRight, Newspaper, AlertCircle, Clock } from 'lucide-react';
import SearchBar from '../components/Search/SearchBar';
import CountUp from 'react-countup';
import { getMarketData } from '../lib/api';

// Mock Data
const popularCards = [
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services', price: 3950.50, change: 1.2, volume: '2.5M' },
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries', price: 2980.00, change: -0.5, volume: '4.1M' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', price: 1450.25, change: 0.8, volume: '8.3M' },
  { symbol: 'INFY.NS', name: 'Infosys Ltd', price: 1620.75, change: 2.1, volume: '3.7M' },
];

const mockSectors = [
  { name: 'IT Services', change: 1.8, trend: 'up' },
  { name: 'Banking', change: -0.4, trend: 'down' },
  { name: 'Auto', change: 2.5, trend: 'up' },
  { name: 'Pharma', change: 0.2, trend: 'up' },
  { name: 'FMCG', change: -1.1, trend: 'down' },
];

const mockNews = [
  { id: 1, title: 'RBI maintains status quo on repo rate, signals prolonged pause', source: 'Bloomberg', time: '2h ago', sentiment: 'neutral' },
  { id: 2, title: 'IT sector Q3 earnings beat expectations led by large deal wins', source: 'Reuters', time: '4h ago', sentiment: 'positive' },
  { id: 3, title: 'Auto sales show signs of rural recovery in December', source: 'Economic Times', time: '5h ago', sentiment: 'positive' },
  { id: 4, title: 'Global inflation concerns weigh on emerging markets', source: 'Financial Times', time: '8h ago', sentiment: 'negative' },
];

export default function HomePage() {
  const [fearGreed, setFearGreed] = useState(68); // 0-100
  const [marketOpen, setMarketOpen] = useState(false);
  const [marketData, setMarketData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Indian market status logic
  useEffect(() => {
    const checkMarketStatus = () => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric'
      });
      const parts = formatter.formatToParts(now);
      const day = parts.find(p => p.type === 'weekday')?.value || '';
      const hourStr = parts.find(p => p.type === 'hour')?.value || '0';
      const minStr = parts.find(p => p.type === 'minute')?.value || '0';
      const hour = parseInt(hourStr, 10);
      const minute = parseInt(minStr, 10);
      
      const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);
      const minutesSinceMidnight = hour * 60 + minute;
      const startMinutes = 9 * 60 + 15; // 9:15 AM
      const endMinutes = 15 * 60 + 30; // 3:30 PM
      
      setMarketOpen(isWeekday && minutesSinceMidnight >= startMinutes && minutesSinceMidnight <= endMinutes);
    };

    checkMarketStatus();
    const interval = setInterval(checkMarketStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch live market data logic
  useEffect(() => {
    const fetchLiveMarketData = async () => {
      try {
        const data = await getMarketData();
        setMarketData(data);
      } catch (err) {
        console.error('Failed to fetch live market data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLiveMarketData();
    const interval = setInterval(fetchLiveMarketData, 20000); // refresh every 20s
    return () => clearInterval(interval);
  }, []);

  // Container variants for staggered children
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="relative min-h-full bg-tv-bg -mt-6 -mx-4 sm:-mx-6 lg:-mx-8 overflow-hidden transition-colors duration-500">
      {/* Candlestick & Grid Background */}
      <div className="absolute inset-0 pointer-events-none opacity-50 dark:opacity-100">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(57,181,73,0.15)_0%,transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(57,181,73,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(57,181,73,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]" />
        {/* Subtle curving glow line */}
        <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent-green to-transparent opacity-30 shadow-[0_0_15px_rgba(57,181,73,0.8)]" style={{ transform: 'rotate(-5deg) translateY(50px)' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24 relative z-10">
      {/* HERO SECTION */}
      <section className="relative text-center space-y-8 max-w-4xl mx-auto pt-16 pb-10 flex flex-col items-center z-10">
        {/* Animated Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-accent-green/10 rounded-full blur-[120px] -z-10 pointer-events-none mix-blend-screen" />
        
        {/* Floating Badges */}
        <motion.div 
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-10 -left-12 glass-panel px-5 py-2.5 rounded-full flex items-center gap-2 text-sm font-bold text-tv-primary shadow-lg hidden md:flex"
        >
          <div className={`w-2.5 h-2.5 rounded-full ${marketOpen ? 'bg-accent-green animate-pulse' : 'bg-gray-400'}`} />
          {marketOpen ? 'Market Open' : 'Market Closed'}
        </motion.div>
        


        <motion.h1 
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-6xl md:text-8xl font-black text-tv-primary tracking-tight leading-[1.1]"
        >
          Stalk the Stock
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-xl md:text-2xl text-tv-secondary font-medium max-w-3xl leading-relaxed"
        >
          Your AI-powered eye on the <span className="text-accent-green font-bold">Indian markets</span>.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="relative w-full max-w-2xl mx-auto z-20 pt-4"
        >
          <SearchBar variant="hero" />
        </motion.div>
      </section>

      {/* MARKET OVERVIEW */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-tv-primary tracking-tight">Market Overview</h2>
          <span className="text-sm text-tv-secondary bg-white/5 px-3 py-1 rounded-full border border-white/10">Live Data</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <OverviewCard 
            title="Total Market Cap" 
            value={parseFloat((390 * (1 + (marketData?.nifty?.change ?? 1.2) / 100)).toFixed(1))} 
            prefix="₹" 
            suffix=" Trillion" 
            trend={(marketData?.nifty?.change ?? 1.2) >= 0 ? 'up' : 'down'} 
            change={parseFloat((marketData?.nifty?.change ?? 1.2).toFixed(2))} 
          />
          <div className="card p-5 group flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Activity className="w-12 h-12" />
            </div>
            <span className="text-sm text-tv-secondary font-medium tracking-wide">Fear & Greed Index</span>
            <div className="mt-4 flex items-end justify-between">
              <div className="text-4xl font-black text-tv-primary">
                <CountUp end={marketData?.fearGreed ?? 68} duration={2} />
              </div>
              <span className={`text-sm font-bold px-2 py-1 rounded border ${(marketData?.fearGreed ?? 68) > 60 ? 'bg-positive/10 text-positive border-positive/20' : 'bg-negative/10 text-negative border-negative/20'}`}>
                {(marketData?.fearGreed ?? 68) > 60 ? 'Greed' : 'Fear'}
              </span>
            </div>
          </div>
          <OverviewCard 
            title="Top Gainer (NIFTY)" 
            value={marketData?.topGainer?.change ?? 12.4} 
            suffix="%" 
            trend="up" 
            subtitle={marketData?.topGainer?.symbol ?? 'TATAMOTORS'} 
            highlight="good"
          />
          <OverviewCard 
            title="Top Loser (NIFTY)" 
            value={marketData?.topLoser?.change ?? 5.2} 
            suffix="%" 
            trend="down" 
            subtitle={marketData?.topLoser?.symbol ?? 'WIPRO'} 
            highlight="bad"
          />
        </div>
      </motion.section>

      {/* TRENDING STOCKS */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-tv-primary tracking-tight">Trending Stocks</h2>
          <Link to="/compare" className="text-sm text-accent-light hover:text-tv-primary transition-colors flex items-center gap-1">
            Compare all <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(marketData?.trending || popularCards).map((stock: any) => (
            <motion.div key={stock.symbol} variants={itemVariants}>
              <Link to={`/stock/${stock.symbol}`} className="block card p-5 group relative overflow-hidden h-full">
                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-accent-green/0 via-transparent to-transparent group-hover:from-accent-green/10 transition-colors duration-500 pointer-events-none" />
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div>
                    <h3 className="font-bold text-tv-primary group-hover:text-accent-light transition-colors text-lg">{stock.symbol.split('.')[0]}</h3>
                    <p className="text-xs text-tv-secondary truncate max-w-[120px] font-medium">{stock.name}</p>
                  </div>
                  <div className={`flex items-center gap-1 text-sm font-bold ${stock.change >= 0 ? 'text-positive bg-positive/10 border border-positive/20' : 'text-negative bg-negative/10 border border-negative/20'} px-2 py-1 rounded-md`}>
                    {stock.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(stock.change)}%
                  </div>
                </div>
                
                <div className="flex items-end justify-between relative z-10">
                  <div className="text-3xl font-black text-tv-primary tracking-tight">
                    ₹{stock.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-tv-secondary font-medium">
                    Vol: {stock.volume}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* SECTORS & NEWS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* SECTORS */}
        <motion.section 
          className="lg:col-span-2 space-y-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-tv-primary tracking-tight">Sector Performance</h2>
            <Link to="/sectors" className="text-sm text-accent-light hover:text-tv-primary transition-colors flex items-center gap-1">
              View all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(marketData?.sectors || mockSectors).map((sector: any, i: number) => (
              <motion.div key={i} variants={itemVariants} className="card p-4 flex items-center justify-between group cursor-pointer hover:bg-white/5">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${sector.trend === 'up' ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'}`}>
                    {sector.trend === 'up' ? <TrendingUp className="w-5 h-5" /> : <TrendingUp className="w-5 h-5 rotate-180" />}
                  </div>
                  <span className="font-semibold text-tv-primary group-hover:text-accent-light transition-colors">{sector.name}</span>
                </div>
                <div className={`font-bold ${sector.trend === 'up' ? 'text-positive' : 'text-negative'}`}>
                  {sector.trend === 'up' ? '+' : ''}{sector.change}%
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* AI NEWS */}
        <motion.section 
          className="space-y-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-tv-primary tracking-tight">AI News Stream</h2>
            <div className="w-2 h-2 bg-accent-light rounded-full animate-pulse" />
          </div>
          <div className="card overflow-hidden h-[400px] relative">
            <div className="absolute inset-0 bg-gradient-to-b from-tv-panel via-transparent to-tv-panel z-10 pointer-events-none" />
            
            {/* Auto-scrolling container mock (using simple CSS animation or just static with hover for this demo) */}
            <div className="absolute inset-0 p-1 overflow-y-auto hidden-scrollbar">
              <div className="space-y-2 pt-4 pb-4">
                {(marketData?.news || mockNews).map((news: any) => (
                  <div 
                    key={news.id} 
                    onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(news.title)}`, '_blank')}
                    className="p-4 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-accent-light bg-accent-green/10 px-2 py-0.5 rounded uppercase tracking-wider">{news.source}</span>
                      <span className="text-xs text-tv-secondary flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {news.time}
                      </span>
                    </div>
                    <h4 className="text-sm font-medium text-tv-primary group-hover:text-tv-primary transition-colors leading-snug">{news.title}</h4>
                    
                    <div className="mt-3 flex items-center gap-2">
                      {news.sentiment === 'positive' && <span className="w-2 h-2 rounded-full bg-positive" />}
                      {news.sentiment === 'negative' && <span className="w-2 h-2 rounded-full bg-negative" />}
                      {news.sentiment === 'neutral' && <span className="w-2 h-2 rounded-full bg-tv-secondary" />}
                      <span className="text-[10px] text-tv-muted uppercase tracking-wider">
                        {news.sentiment} Sentiment
                      </span>
                    </div>
                  </div>
                ))}
                {/* Duplicate for scrolling effect mock */}
                 {(marketData?.news || mockNews).map((news: { id: string | number, source: string, time: string, title: string }) => (
                  <div 
                    key={news.id + 'dup'} 
                    onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(news.title)}`, '_blank')}
                    className="p-4 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-accent-light bg-accent-green/10 px-2 py-0.5 rounded uppercase tracking-wider">{news.source}</span>
                      <span className="text-xs text-tv-secondary flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {news.time}
                      </span>
                    </div>
                    <h4 className="text-sm font-medium text-tv-primary group-hover:text-tv-primary transition-colors leading-snug">{news.title}</h4>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      </div>

      {/* FEATURES GRID */}
      <motion.section 
        className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20"
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <FeatureCard 
          icon={<BarChart2 className="w-8 h-8 text-accent-green" />}
          title="Advanced Comparison"
          desc="Side-by-side analysis of key metrics, sector benchmarks, and AI-generated summaries."
          link="/compare"
          delay={0.1}
        />
        <FeatureCard 
          icon={<Layers className="w-8 h-8 text-purple-400" />}
          title="Sector Deep Dive"
          desc="Understand how a company performs relative to its industry peers with visual benchmarks."
          link="/sectors"
          delay={0.2}
        />
        <FeatureCard 
          icon={<Newspaper className="w-8 h-8 text-positive" />}
          title="Mutual Fund Discovery"
          desc="Discover top-performing funds and analyze their risk-return profiles instantly."
          link="/funds"
          delay={0.3}
        />
        <FeatureCard 
          icon={<BookOpen className="w-8 h-8 text-yellow-500" />}
          title="AI Financial Glossary"
          desc="Learn complex financial jargon with simple, one-sentence AI explanations."
          link="/glossary"
          delay={0.4}
        />
      </motion.section>
      </div>
    </div>
  );
}

// Helper Components
function OverviewCard({ title, value, prefix = "", suffix = "", trend, change, subtitle, highlight }: any) {
  return (
    <div className="card p-5 group flex flex-col justify-between relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="flex justify-between items-start relative z-10">
        <span className="text-sm text-tv-secondary font-medium tracking-wide">{title}</span>
        {trend && (
          <div className={`p-1 rounded bg-white/5 ${trend === 'up' ? 'text-positive' : 'text-negative'}`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingUp className="w-4 h-4 rotate-180" />}
          </div>
        )}
      </div>
      
      <div className="mt-4 relative z-10">
        <div className={`text-4xl font-black tracking-tight ${highlight === 'good' ? 'text-positive drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]' : highlight === 'bad' ? 'text-negative drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]' : 'text-tv-primary'}`}>
          <span className="text-2xl mr-1 opacity-70">{prefix}</span>
          <CountUp end={value} decimals={1} duration={2} />
          <span className="text-lg ml-1 opacity-70">{suffix}</span>
        </div>
        {(change !== undefined || subtitle) && (
          <div className="flex items-center gap-2 mt-2">
            {subtitle && <span className="text-xs font-bold uppercase tracking-wider text-tv-primary bg-tv-primary/5 px-2 py-0.5 rounded">{subtitle}</span>}
            {change !== undefined && (
              <span className={`text-xs font-bold ${change >= 0 ? 'text-positive' : 'text-negative'}`}>
                {change >= 0 ? '+' : ''}{change}%
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, link, delay }: { icon: any, title: string, desc: string, link: string, delay: number }) {
  return (
    <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { delay, type: "spring" } } }}>
      <Link to={link} className="card p-6 flex items-start gap-5 hover:bg-white/5 transition-all group overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
        <div className="p-4 glass-panel rounded-xl group-hover:scale-110 transition-transform duration-500 relative z-10">
          {icon}
        </div>
        <div className="relative z-10">
          <h3 className="text-xl font-bold text-tv-primary mb-2 group-hover:text-accent-light transition-colors flex items-center gap-2">
            {title} <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-sm text-tv-secondary leading-relaxed">{desc}</p>
        </div>
      </Link>
    </motion.div>
  );
}
