import jwt from 'jsonwebtoken';
import { getDb } from '../db/schema.js';
import { error } from '../utils/response.js';

const JWT_SECRET = process.env.JWT_SECRET || 'finresearch-secret-key-12345';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return error(res, 'Access token is required', 401);
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return error(res, 'Invalid or expired access token', 403);
    }

    const db = getDb();
    const user = db.prepare('SELECT id, email, username FROM users WHERE id = ?').get(decoded.id);

    if (!user) {
      return error(res, 'User not found', 401);
    }

    req.user = user;
    next();
  });
}
