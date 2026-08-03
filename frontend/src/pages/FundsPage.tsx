import React, { useState, useEffect } from 'react';
import { MutualFund } from '../types';
import { searchFunds, getTopFunds } from '../lib/api';
import { Search, TrendingUp, Filter, Loader2 } from 'lucide-react';
import Badge from '../components/UI/Badge';
import BackButton from '../components/UI/BackButton';

export default function FundsPage() {
  const [funds, setFunds] = useState<MutualFund[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    getTopFunds().then(setFunds).finally(() => setLoading(false));
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const results = query ? await searchFunds(query) : await getTopFunds();
      setFunds(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <BackButton />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-tv-primary mb-2">Mutual Funds</h1>
          <p className="text-tv-secondary">Discover and analyze top performing Indian mutual funds.</p>
        </div>
        
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tv-secondary" />
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search funds..." 
              className="w-full bg-tv-panel border border-tv-border rounded-md py-2 pl-9 pr-4 text-sm text-tv-primary focus:border-accent-blue outline-none"
            />
          </div>
          <button type="submit" className="btn-primary py-2 px-3">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-blue" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {funds.map(fund => (
            <div key={fund.scheme_code} className="card p-5 hover:border-tv-secondary transition-colors cursor-pointer group">
              <div className="mb-4">
                <h3 className="font-bold text-tv-primary mb-1 group-hover:text-accent-blue transition-colors line-clamp-2">{fund.name}</h3>
                <p className="text-xs text-tv-secondary">{fund.fund_house}</p>
              </div>
              
              <div className="flex gap-2 mb-4">
                <Badge variant="default">{fund.category}</Badge>
                <Badge variant={fund.risk === 'High' ? 'danger' : fund.risk === 'Moderate' ? 'warning' : 'success'}>
                  {fund.risk} Risk
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-tv-border mb-4">
                <div>
                  <div className="text-xs text-tv-secondary mb-1">1Y Return</div>
                  <div className="font-medium text-positive">+{fund.returns_1y.toFixed(2)}%</div>
                </div>
                <div>
                  <div className="text-xs text-tv-secondary mb-1">3Y Return</div>
                  <div className="font-medium text-positive">+{fund.returns_3y.toFixed(2)}%</div>
                </div>
                <div>
                  <div className="text-xs text-tv-secondary mb-1">5Y Return</div>
                  <div className="font-medium text-positive">+{fund.returns_5y.toFixed(2)}%</div>
                </div>
              </div>

              <div className="flex justify-between items-center text-sm">
                <div>
                  <span className="text-tv-secondary">NAV: </span>
                  <span className="text-tv-primary font-medium">₹{fund.nav.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-tv-secondary">Size: </span>
                  <span className="text-tv-primary font-medium">₹{(fund.aum).toFixed(0)}Cr</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
