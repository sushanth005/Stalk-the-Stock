import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { getDb } from '../db/schema.js';
import { success, error } from '../utils/response.js';

const JWT_SECRET = process.env.JWT_SECRET || 'finresearch-secret-key-12345';

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  username: z.string().min(3, 'Username must be at least 3 characters long'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function signup(req, res) {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      const errMsg = parsed.error.issues.map(i => i.message).join(', ');
      return error(res, errMsg, 400);
    }

    const { email, password, username } = parsed.data;
    const db = getDb();

    // Check if user exists
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return error(res, 'A user with this email already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = db.prepare(
      'INSERT INTO users (email, password, username, created_at) VALUES (?, ?, ?, ?)'
    ).run(email.toLowerCase(), hashedPassword, username, Date.now());

    // Generate JWT
    const token = jwt.sign({ id: result.lastInsertRowid }, JWT_SECRET, { expiresIn: '7d' });

    return success(res, {
      token,
      user: {
        id: result.lastInsertRowid,
        email: email.toLowerCase(),
        username,
      },
    });
  } catch (err) {
    console.error('[AuthController] signup error:', err);
    return error(res, 'Failed to sign up user');
  }
}

export async function login(req, res) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const errMsg = parsed.error.issues.map(i => i.message).join(', ');
      return error(res, errMsg, 400);
    }

    const { email, password } = parsed.data;
    const db = getDb();

    // Find user
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) {
      return error(res, 'Invalid email or password', 401);
    }

    // Compare passwords
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return error(res, 'Invalid email or password', 401);
    }

    // Generate JWT
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

    return success(res, {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    });
  } catch (err) {
    console.error('[AuthController] login error:', err);
    return error(res, 'Failed to log in');
  }
}

export async function getMe(req, res) {
  try {
    return success(res, req.user);
  } catch (err) {
    console.error('[AuthController] getMe error:', err);
    return error(res, 'Failed to retrieve profile');
  }
}
