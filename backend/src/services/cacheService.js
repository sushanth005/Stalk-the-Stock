/**
 * In-memory TTL cache service
 */

const store = new Map();

export const PRICE_TTL = 1 * 60 * 1000;         // 1 minute (in-memory caching 1-5 min TTL)
export const EXPLANATION_TTL = 24 * 60 * 60 * 1000; // 24 hours
export const FUNDAMENTALS_TTL = 5 * 60 * 1000; // 5 minutes (in-memory caching 1-5 min TTL)
export const FUND_TTL = 30 * 60 * 1000;           // 30 minutes

export const cacheService = {
  get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    return entry.value;
  },

  set(key, value, ttlMs = PRICE_TTL) {
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
  },

  del(key) {
    store.delete(key);
  },

  has(key) {
    const entry = store.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      store.delete(key);
      return false;
    }
    return true;
  },

  clear() {
    store.clear();
  },

  size() {
    return store.size;
  },
};

/**
 * DB-backed explanation cache
 */
export function getCachedExplanation(symbol, db) {
  const row = db.prepare(
    'SELECT explanation, created_at FROM explanations_cache WHERE symbol = ?'
  ).get(symbol.toUpperCase());

  if (!row) return null;

  const age = Date.now() - row.created_at;
  if (age > EXPLANATION_TTL) {
    db.prepare('DELETE FROM explanations_cache WHERE symbol = ?').run(symbol.toUpperCase());
    return null;
  }

  return row.explanation;
}

export function setCachedExplanation(symbol, explanation, db) {
  db.prepare(`
    INSERT OR REPLACE INTO explanations_cache (symbol, explanation, created_at)
    VALUES (?, ?, ?)
  `).run(symbol.toUpperCase(), explanation, Date.now());
}
