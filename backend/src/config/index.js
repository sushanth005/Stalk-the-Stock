import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  groqApiKey: process.env.GROQ_API_KEY || '',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: {
    path: './data/finresearch.db',
  },
  cache: {
    priceTtlMs: 60 * 60 * 1000,         // 1 hour
    explanationTtlMs: 24 * 60 * 60 * 1000, // 24 hours
    fundamentalsTtlMs: 4 * 60 * 60 * 1000, // 4 hours
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
  },
};
