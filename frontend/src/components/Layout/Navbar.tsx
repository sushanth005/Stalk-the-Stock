import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import SearchBar from '../Search/SearchBar';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Compare', path: '/compare' },
    { name: 'Funds', path: '/funds' },
    { name: 'Sectors', path: '/sectors' },
    { name: 'Glossary', path: '/glossary' },
    { name: 'Watchlist', path: '/watchlist' },
  ];

  return (
    <nav 
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-tv-panel backdrop-blur-lg border-b border-accent-green/20 shadow-lg' 
          : 'bg-tv-panel border-b border-accent-green/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <img 
                src="/src/logo.png" 
                alt="Stalk the Stock" 
                className="h-9 w-auto group-hover:scale-105 transition-transform duration-200"
              />
              <span className="text-tv-primary font-bold text-lg hidden sm:block tracking-tight">
                Stalk the <span className="text-accent-green">Stock</span>
              </span>
            </NavLink>
          </div>
          
          <div className="flex-1 max-w-lg mx-8 hidden md:block">
            <SearchBar />
          </div>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `text-sm font-medium transition-all hover:text-accent-green relative px-1 py-2 ${
                    isActive ? 'text-accent-green' : 'text-tv-secondary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.name}
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-green rounded-t-full shadow-glow-sm"
                        initial={false}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-tv-secondary hover:text-accent-green hover:bg-accent-green/10 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-tv-secondary hover:text-accent-green hover:bg-accent-green/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-tv-secondary hover:text-accent-green p-2 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-accent-green/10 overflow-hidden bg-tv-panel backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-4">
              <SearchBar />
              <div className="flex flex-col space-y-3 pt-4 border-t border-accent-green/10">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `text-base font-medium transition-colors p-2 rounded-lg ${
                        isActive ? 'text-accent-green bg-accent-green/10' : 'text-tv-primary hover:bg-accent-green/5'
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

