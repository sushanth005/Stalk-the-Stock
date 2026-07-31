import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/index.js';
import { initializeDb, seedDb } from './db/schema.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

async function startServer() {
  const app = express();

  // === Database Initialization ===
  console.log('\n🗄️  Initializing database...');
  const db = initializeDb();
  seedDb(db);
  console.log(`✓ Database ready at ${config.db.path}`);

  // === Security Middleware ===
  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
  }));

  // === CORS ===
  app.use(cors({
    origin: [config.frontendUrl, 'http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  }));

  // === Body Parsing ===
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // === Rate Limiting ===
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests, please try again later.' },
  });
  app.use('/api', limiter);

  // === Request Logging (dev only) ===
  if (config.nodeEnv === 'development') {
    app.use((req, _res, next) => {
      console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
      next();
    });
  }

  // === API Routes ===
  app.use('/api', routes);

  // === Error Handlers ===
  app.use(notFound);
  app.use(errorHandler);

  // === Start Server ===
  const server = app.listen(config.port, () => {
    console.log(`
🚀 FinResearch AI Backend running!
   ➜ http://localhost:${config.port}
   Environment: ${config.nodeEnv}
   Database:    ${config.db.path}
   GROQ Key:    ${config.groqApiKey ? '✓ Set' : '✗ NOT SET (AI explain will fail)'}
   
   Key endpoints:
   GET  /api/health
   GET  /api/stock/TCS.NS
   GET  /api/compare?symbols=TCS.NS,INFY.NS
   POST /api/explain
   GET  /api/funds/top
   GET  /api/sectors
   GET  /api/glossary
`);
  });

  // === Graceful Shutdown ===
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(() => {
      console.log('HTTP server closed.');
      try { db.close(); } catch {}
      process.exit(0);
    });
    // Force close after 10s
    setTimeout(() => { process.exit(1); }, 10000);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
  });
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
