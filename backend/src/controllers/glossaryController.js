import { getDb } from '../db/schema.js';
import { success, error } from '../utils/response.js';

export async function getGlossary(req, res) {
  try {
    const db = getDb();
    const terms = db.prepare('SELECT * FROM glossary ORDER BY term ASC').all();
    return success(res, terms);
  } catch (err) {
    console.error('[GlossaryController] getGlossary error:', err);
    return error(res, 'Failed to fetch glossary');
  }
}

export async function getTerm(req, res) {
  try {
    const db = getDb();
    const term = decodeURIComponent(req.params.term);
    const row = db.prepare('SELECT * FROM glossary WHERE term = ? COLLATE NOCASE').get(term);
    if (!row) return error(res, 'Term not found', 404);
    return success(res, row);
  } catch (err) {
    console.error('[GlossaryController] getTerm error:', err);
    return error(res, 'Failed to fetch term');
  }
}
