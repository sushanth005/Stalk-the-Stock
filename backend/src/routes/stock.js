import express from 'express';
import { searchStocks } from '../services/yahooFinanceService.js';
import { success, error } from '../utils/response.js';
import { getStock, compareStocks, getHealth, getMarketData, chatWithAssistant, compareStocksExplain } from '../controllers/stockController.js';
import { explain } from '../controllers/explainController.js';

const router = express.Router();

// Health
router.get('/health', getHealth);

// Stock data
router.get('/stock/:symbol', getStock);

// Compare multiple stocks
router.get('/compare', compareStocks);
router.post('/compare/explain', compareStocksExplain);

// AI Explanation (POST)
router.post('/explain', explain);

// Live market data
router.get('/market-data', getMarketData);

// AI Chat Assistant
router.post('/chat', chatWithAssistant);

// Search stocks (Yahoo Finance search)
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q;
    if (!query || String(query).trim().length < 1) {
      return error(res, 'Query parameter q is required', 400);
    }
    const results = await searchStocks(String(query).trim());
    return success(res, results);
  } catch (err) {
    console.error('[Search] Error:', err.message);
    return error(res, 'Search failed');
  }
});

export default router;
