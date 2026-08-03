import React, { useState } from 'react';
import { useWatchlists } from '../hooks/useWatchlist';
import { Bookmark, Plus, Trash2, Loader2, ChevronRight } from 'lucide-react';
import EmptyState from '../components/UI/EmptyState';
import { Link } from 'react-router-dom';
import Badge from '../components/UI/Badge';
import BackButton from '../components/UI/BackButton';

export default function WatchlistPage() {
  const { watchlists, loading, createWatchlist, deleteWatchlist } = useWatchlists();
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    setCreating(true);
    try {
      await createWatchlist(newListName);
      setNewListName('');
    } catch (e) {
      console.error(e);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">
      <BackButton />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-tv-primary mb-2">Watchlists</h1>
          <p className="text-tv-secondary">Track your favorite stocks and analyze their performance.</p>
        </div>
      </div>

      <div className="card p-4 mb-8 flex gap-4">
        <form onSubmit={handleCreate} className="flex-1 flex gap-2">
          <input 
            type="text" 
            value={newListName}
            onChange={e => setNewListName(e.target.value)}
            placeholder="New watchlist name..."
            className="flex-1 bg-tv-bg border border-tv-border rounded-md px-4 py-2 text-sm outline-none focus:border-accent-blue"
          />
          <button type="submit" disabled={creating || !newListName.trim()} className="btn-primary">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Create
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-blue" /></div>
      ) : watchlists.length === 0 ? (
        <EmptyState 
          icon={<Bookmark className="w-8 h-8" />}
          title="No Watchlists Yet"
          description="Create your first watchlist above to start tracking stocks."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {watchlists.map(list => (
            <div key={list.id} className="card flex flex-col hover:border-tv-secondary transition-colors group">
              <div className="p-5 border-b border-tv-border flex justify-between items-center">
                <h3 className="font-bold text-lg text-tv-primary">{list.name}</h3>
                <button 
                  onClick={() => deleteWatchlist(list.id)}
                  className="text-tv-secondary hover:text-negative opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 flex-1">
                <div className="text-sm text-tv-secondary mb-4">
                  {list.symbols.length} symbol{list.symbols.length !== 1 ? 's' : ''}
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {list.symbols.slice(0, 5).map(symbol => (
                    <Badge key={symbol} variant="default">{symbol}</Badge>
                  ))}
                  {list.symbols.length > 5 && <Badge variant="default">+{list.symbols.length - 5} more</Badge>}
                </div>
              </div>
              <Link 
                to={`#`} // Ideally links to a specific watchlist detail view
                className="p-4 bg-tv-bg/50 text-accent-blue text-sm font-medium flex items-center justify-center gap-1 hover:bg-tv-border transition-colors rounded-b-lg"
              >
                View full list <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
