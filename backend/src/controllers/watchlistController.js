import { z } from 'zod';
import { getDb } from '../db/schema.js';
import { getQuote } from '../services/yahooFinanceService.js';
import { success, error } from '../utils/response.js';

const watchlistSchema = z.object({
  name: z.string().min(1).max(50),
  symbols: z.array(z.string().min(1).max(20)).default([]),
});

export async function getWatchlists(req, res) {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM watchlists WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    const watchlists = rows.map((row) => ({
      ...row,
      symbols: JSON.parse(row.symbols || '[]'),
    }));
    return success(res, watchlists);
  } catch (err) {
    return error(res, 'Failed to fetch watchlists');
  }
}

export async function createWatchlist(req, res) {
  try {
    const parsed = watchlistSchema.safeParse(req.body);
    if (!parsed.success) return error(res, 'Invalid request body', 400);

    const { name, symbols } = parsed.data;
    const db = getDb();
    const now = Date.now();

    const result = db.prepare(`
      INSERT INTO watchlists (user_id, name, symbols, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(req.user.id, name, JSON.stringify(symbols.map((s) => s.toUpperCase())), now, now);

    const created = db.prepare('SELECT * FROM watchlists WHERE id = ? AND user_id = ?').get(result.lastInsertRowid, req.user.id);
    return success(res, { ...created, symbols: JSON.parse(created.symbols) }, 201);
  } catch (err) {
    return error(res, 'Failed to create watchlist');
  }
}

export async function updateWatchlist(req, res) {
  try {
    const { id } = req.params;
    const db = getDb();
    const existing = db.prepare('SELECT * FROM watchlists WHERE id = ? AND user_id = ?').get(id, req.user.id);
    if (!existing) return error(res, 'Watchlist not found', 404);

    const { name, symbols } = req.body;
    const updates = [];
    const values = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (symbols !== undefined) { updates.push('symbols = ?'); values.push(JSON.stringify(symbols.map((s) => s.toUpperCase()))); }
    updates.push('updated_at = ?');
    values.push(Date.now());
    values.push(id);
    values.push(req.user.id);

    db.prepare(`UPDATE watchlists SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...values);
    const updated = db.prepare('SELECT * FROM watchlists WHERE id = ? AND user_id = ?').get(id, req.user.id);
    return success(res, { ...updated, symbols: JSON.parse(updated.symbols) });
  } catch (err) {
    return error(res, 'Failed to update watchlist');
  }
}

export async function deleteWatchlist(req, res) {
  try {
    const { id } = req.params;
    const db = getDb();
    const existing = db.prepare('SELECT id FROM watchlists WHERE id = ? AND user_id = ?').get(id, req.user.id);
    if (!existing) return error(res, 'Watchlist not found', 404);
    db.prepare('DELETE FROM watchlists WHERE id = ? AND user_id = ?').run(id, req.user.id);
    return success(res, { deleted: true });
  } catch (err) {
    return error(res, 'Failed to delete watchlist');
  }
}

export async function getWatchlistStocks(req, res) {
  try {
    const { id } = req.params;
    const db = getDb();
    const watchlist = db.prepare('SELECT * FROM watchlists WHERE id = ? AND user_id = ?').get(id, req.user.id);
    if (!watchlist) return error(res, 'Watchlist not found', 404);

    const symbols = JSON.parse(watchlist.symbols || '[]');
    if (symbols.length === 0) return success(res, []);

    const quotes = [];
    for (const sym of symbols) {
      try {
        const quote = await getQuote(sym);
        quotes.push(quote ? { ...quote, symbol: sym } : { symbol: sym, error: 'Not found' });
      } catch (err) {
        console.error(`[WatchlistController] Error getting quote for ${sym}:`, err.message);
        quotes.push({ symbol: sym, error: err.message || 'Failed to fetch' });
      }
    }

    return success(res, quotes);
  } catch (err) {
    return error(res, 'Failed to fetch watchlist stocks');
  }
}
