import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Star, ChevronDown, ChevronRight, Building2, TrendingUp, ChevronLeft, ChevronRight as ChevronRightIcon, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from '../../context/SidebarContext';

const popularStocks = [
  'TCS.NS', 'RELIANCE.NS', 'INFY.NS', 'HDFCBANK.NS', 
  'WIPRO.NS', 'ITC.NS', 'TATAMOTORS.NS', 'BAJFINANCE.NS'
];

export default function Sidebar() {
  const { isOpen, setIsOpen } = useSidebar();
  const [popularOpen, setPopularOpen] = useState(true);

  return (
    <>
      <motion.aside
        initial={{ width: 240 }}
        animate={{ width: isOpen ? 240 : 0 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className={`hidden lg:flex flex-col border-r border-accent-green/15 bg-tv-panel backdrop-blur-md h-[calc(100vh-104px)] sticky top-[104px] overflow-y-auto overflow-x-hidden z-20`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-accent-green/10 sticky top-0 bg-tv-panel backdrop-blur-md z-10 h-14">
          <AnimatePresence>
            {isOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-semibold text-accent-green text-xs uppercase tracking-widest"
              >
                Explore
              </motion.span>
            )}
          </AnimatePresence>
          <button
            onClick={() => setIsOpen(false)}
            className="text-tv-secondary hover:text-accent-green transition-colors ml-auto p-1.5 rounded-md hover:bg-accent-green/10"
            title="Close sidebar"
          >
            <ChevronLeft size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-6 flex-1">
          <div>
            <button
              onClick={() => setPopularOpen(!popularOpen)}
              className="flex items-center w-full px-4 py-2 text-tv-secondary hover:text-tv-primary transition-colors group"
              title="Popular Stocks"
            >
              <div className="p-2 rounded-lg bg-accent-green/10 group-hover:bg-accent-green/20 group-hover:text-accent-green transition-colors mr-3">
                <Star size={18} />
              </div>
              <span className="font-medium text-sm">Popular Stocks</span>
              {popularOpen ? <ChevronDown size={14} className="ml-auto" /> : <ChevronRightIcon size={14} className="ml-auto" />}
            </button>

            <AnimatePresence>
              {popularOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-2 flex flex-col space-y-1 px-3 overflow-hidden"
                >
                  {popularStocks.map((symbol) => (
                    <NavLink
                      key={symbol}
                      to={`/stock/${symbol}`}
                      className={({ isActive }) =>
                        `px-4 py-2 text-sm rounded-lg transition-all flex items-center gap-3 relative overflow-hidden group ${
                          isActive ? 'text-accent-green font-medium' : 'text-tv-secondary hover:text-tv-primary hover:bg-accent-green/5'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.div
                              layoutId="sidebar-active"
                              className="absolute inset-0 bg-accent-green/10 border border-accent-green/20 rounded-lg"
                              initial={false}
                              transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                          )}
                          <TrendingUp size={14} className={`relative z-10 ${isActive ? 'text-accent-green' : 'opacity-0 group-hover:opacity-50'}`} />
                          <span className="relative z-10">{symbol.split('.')[0]}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <NavLink
              to="/sectors"
              className="flex items-center w-full px-4 py-2 text-tv-secondary hover:text-tv-primary transition-colors group"
              title="Market Sectors"
            >
              <div className="p-2 rounded-lg bg-accent-green/10 group-hover:bg-accent-green/20 group-hover:text-accent-green transition-colors mr-3">
                <Building2 size={18} />
              </div>
              <span className="font-medium text-sm">Market Sectors</span>
            </NavLink>
          </div>
        </div>
      </motion.aside>

      {/* Floating toggle button when sidebar is closed */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onClick={() => setIsOpen(true)}
            className="hidden lg:flex fixed left-0 top-1/2 -translate-y-1/2 z-30 flex-col items-center justify-center w-6 h-16 bg-accent-green/20 hover:bg-accent-green/40 border border-accent-green/30 hover:border-accent-green/60 rounded-r-lg transition-all text-accent-green shadow-glow-sm"
            title="Open sidebar"
          >
            <ChevronRightIcon size={14} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
