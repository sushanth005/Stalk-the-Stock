import { getDb } from '../db/schema.js';
import { success, error } from '../utils/response.js';
import { explainGlossaryTerm } from '../services/groqService.js';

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

export async function explainGlossary(req, res) {
  try {
    const { term } = req.body;
    if (!term) return error(res, 'Term is required', 400);

    const db = getDb();
    
    // Check if it exists in DB (case-insensitive)
    const existing = db.prepare('SELECT * FROM glossary WHERE term = ? COLLATE NOCASE').get(term);
    if (existing) {
      return success(res, existing);
    }

    // Dynamic fetch from Groq
    const result = await explainGlossaryTerm(term);

    // Save to glossary database table so it is available locally next time
    db.prepare(`
      INSERT INTO glossary (term, short_explanation, full_explanation, example)
      VALUES (?, ?, ?, ?)
    `).run(result.term, result.short_explanation, result.full_explanation, result.example);

    const saved = db.prepare('SELECT * FROM glossary WHERE term = ? COLLATE NOCASE').get(result.term);
    return success(res, saved, 201);
  } catch (err) {
    console.error('[GlossaryController] explainGlossary error:', err);
    return error(res, err.message || 'Failed to explain term');
  }
}
