import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Moon, Sun, LogOut, User } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import SearchBar from '../Search/SearchBar';
import { motion, AnimatePresence } from 'framer-motion';
import AuthModal from '../Auth/AuthModal';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const { isOpen, toggleSidebar } = useSidebar();
  const [showExploreGuide, setShowExploreGuide] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const hasSeenGuide = sessionStorage.getItem('exploreGuideSeen');
    if (!hasSeenGuide && !isOpen) {
      const delayTimer = setTimeout(() => {
        setShowExploreGuide(true);
        
        const closeTimer = setTimeout(() => {
          setShowExploreGuide(false);
          sessionStorage.setItem('exploreGuideSeen', 'true');
        }, 5000);

        return () => clearTimeout(closeTimer);
      }, 1000);

      return () => clearTimeout(delayTimer);
    }
  }, [isOpen]);

  const handleExploreClick = () => {
    toggleSidebar();
    setShowExploreGuide(false);
    sessionStorage.setItem('exploreGuideSeen', 'true');
  };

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
          <div className="flex items-center gap-4">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <img 
                src="/src/logo2.png" 
                alt="Stalk the Stock" 
                className="h-9 w-auto group-hover:scale-105 transition-transform duration-200"
              />
              <span className="text-tv-primary font-bold text-lg hidden sm:block tracking-tight">
                Stalk the <span className="text-accent-green">Stock</span>
              </span>
            </NavLink>

            {/* Explore Toggle Button with Guide Overlay */}
            <div className="relative">
              <button
                onClick={handleExploreClick}
                className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                  isOpen 
                    ? 'bg-accent-green/10 border-accent-green/30 text-accent-green' 
                    : 'bg-tv-panel border-tv-border/20 text-tv-primary hover:bg-tv-border'
                }`}
                title="Toggle Sidebar"
              >
                <Menu className="w-4 h-4" />
                <span>Explore</span>
              </button>

              <AnimatePresence>
                {showExploreGuide && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-12 left-0 w-64 bg-accent-green text-white p-4.5 rounded-xl shadow-xl z-50 border border-accent-light/20 flex flex-col gap-2.5 font-sans"
                  >
                    {/* Tiny Arrow pointing up to the button */}
                    <div className="absolute -top-1.5 left-6 w-3 h-3 bg-accent-green rotate-45 border-t border-l border-accent-light/10" />

                    <div className="flex items-center gap-2">
                      <span className="text-base">👇</span>
                      <h4 className="font-bold text-sm tracking-tight text-white font-sans">Discover Popular Stocks</h4>
                    </div>
                    <p className="text-xs text-white/90 leading-relaxed font-medium font-sans">
                      Click here to toggle the sidebar and explore trending stocks and sectors.
                    </p>
                    
                    <button
                      onClick={() => {
                        setShowExploreGuide(false);
                        sessionStorage.setItem('exploreGuideSeen', 'true');
                      }}
                      className="text-[10px] self-end font-extrabold uppercase tracking-wider text-white/70 hover:text-white mt-1 transition-colors cursor-pointer"
                    >
                      Got it
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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
              className="p-2 rounded-full text-tv-secondary hover:text-accent-green hover:bg-accent-green/10 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Auth Button/User Profile */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-4 border-l border-accent-green/10 pl-4 h-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-accent-green/10 flex items-center justify-center border border-accent-green/20">
                    <span className="text-accent-green text-sm font-bold uppercase">{user.username.slice(0, 2)}</span>
                  </div>
                  <span className="text-sm font-medium text-tv-primary max-w-[100px] truncate" title={user.username}>
                    {user.username}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-full text-tv-secondary hover:text-negative hover:bg-negative/10 transition-colors cursor-pointer"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="btn-primary py-1.5 px-4 text-sm font-semibold rounded-lg shadow-md shadow-accent-green/10 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-tv-secondary hover:text-accent-green hover:bg-accent-green/10 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-tv-secondary hover:text-accent-green p-2 transition-colors cursor-pointer"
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

                {/* Mobile Auth Button */}
                <div className="pt-3 border-t border-accent-green/10">
                  {isAuthenticated && user ? (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-accent-green/5 border border-accent-green/10">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-accent-green/20 flex items-center justify-center">
                          <span className="text-accent-green text-sm font-bold uppercase">{user.username.slice(0, 2)}</span>
                        </div>
                        <span className="text-sm font-medium text-tv-primary max-w-[120px] truncate">{user.username}</span>
                      </div>
                      <button
                        onClick={() => {
                          logout();
                          setMobileMenuOpen(false);
                        }}
                        className="flex items-center gap-1.5 text-xs text-negative font-semibold px-2.5 py-1.5 rounded bg-negative/10 hover:bg-negative/20 transition-all cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Log Out
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setAuthModalOpen(true);
                        setMobileMenuOpen(false);
                      }}
                      className="w-full btn-primary py-2.5 text-center text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      Sign In
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </nav>
  );
}
