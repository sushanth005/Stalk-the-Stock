import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function IntroOverlay() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem('introSeen');
    if (!hasSeenIntro) {
      setIsVisible(true);
    }
  }, []);

  const handleEnter = () => {
    setIsVisible(false);
    sessionStorage.setItem('introSeen', 'true');
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -50, scale: 1.05 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] bg-tv-bg flex flex-col items-center justify-center overflow-hidden font-sans"
        >
          {/* Animated Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(57,181,73,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(57,181,73,0.04)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

          {/* Deep Green Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] rounded-full blur-[150px] pointer-events-none" style={{ background: 'rgba(57,181,73,0.08)' }} />
          <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[120px] pointer-events-none" style={{ background: 'rgba(26,122,39,0.1)' }} />

          {/* Floating Candlesticks & Elements */}
          <FloatingElements />

          <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
              className="mb-6"
            >
              <img src="/src/logo2.png" alt="Stalk the Stock" className="h-28 w-auto drop-shadow-lg" />
            </motion.div>

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-tv-secondary text-sm font-medium mb-6 backdrop-blur-md"
              style={{ background: 'rgba(57,181,73,0.08)', borderColor: 'rgba(57,181,73,0.25)' }}
            >
              <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
              Smart Market Analysis
            </motion.div>

            {/* Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
              className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-[1.1] mb-6"
              style={{ color: 'rgb(var(--color-tv-primary))' }}
            >
              Stalk the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-green via-accent-light to-positive">
                Stock
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
              className="text-lg md:text-xl text-tv-secondary max-w-2xl font-medium leading-relaxed mb-12"
            >
              Advanced market analytics, intelligent sector comparisons, and AI-powered insights designed for the modern investor.
            </motion.p>

            {/* CTA Button */}
            <motion.button
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8, ease: "easeOut" }}
              onClick={handleEnter}
              className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-bold text-lg transition-all hover:scale-105 overflow-hidden shadow-glow"
              style={{ background: 'linear-gradient(135deg, #39B549, #1A7A27)', color: 'white' }}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-full" style={{ background: 'linear-gradient(135deg, #5FD96F, #39B549)' }} />
              <span className="relative z-10">Enter Platform</span>
              <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


// Subcomponent for floating background elements
function FloatingElements() {
  const elements = Array.from({ length: 15 });
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {elements.map((_, i) => {
        const isUp = Math.random() > 0.5;
        const color = isUp ? 'bg-positive/20' : 'bg-negative/20';
        const borderColor = isUp ? 'border-positive/40' : 'border-negative/40';
        const size = Math.random() * 40 + 20;
        const delay = Math.random() * 5;
        const duration = Math.random() * 10 + 15;
        
        return (
          <motion.div
            key={i}
            initial={{ 
              opacity: 0, 
              y: '100vh',
              x: `${Math.random() * 100}vw` 
            }}
            animate={{ 
              opacity: [0, 0.5, 0],
              y: '-20vh',
              x: `${Math.random() * 100}vw`
            }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute flex flex-col items-center"
          >
            {/* Wick */}
            <div className={`w-0.5 h-16 ${isUp ? 'bg-positive/30' : 'bg-negative/30'}`} />
            {/* Body */}
            <div className={`absolute top-1/2 -translate-y-1/2 w-3 rounded-sm border backdrop-blur-sm ${color} ${borderColor}`} style={{ height: `${size}px` }} />
          </motion.div>
        );
      })}
      
      {/* Floating Tickers */}
      {['TCS.NS', 'RELIANCE', 'INFY', 'HDFCBANK'].map((ticker, i) => (
        <motion.div
          key={`ticker-${i}`}
          initial={{ opacity: 0, x: i % 2 === 0 ? '-10vw' : '110vw', y: `${15 + i * 20}vh` }}
          animate={{ opacity: [0, 0.3, 0], x: i % 2 === 0 ? '110vw' : '-10vw' }}
          transition={{ duration: 25 + Math.random() * 10, delay: i * 2, repeat: Infinity, ease: "linear" }}
          className="absolute text-2xl font-bold text-tv-primary/5 whitespace-nowrap"
        >
          {ticker}
        </motion.div>
      ))}
    </div>
  );
}
