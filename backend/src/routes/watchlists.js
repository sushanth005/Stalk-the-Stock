import express from 'express';
import {
  getWatchlists,
  createWatchlist,
  updateWatchlist,
  deleteWatchlist,
  getWatchlistStocks,
} from '../controllers/watchlistController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/watchlists', authenticateToken, getWatchlists);
router.post('/watchlists', authenticateToken, createWatchlist);
router.put('/watchlists/:id', authenticateToken, updateWatchlist);
router.delete('/watchlists/:id', authenticateToken, deleteWatchlist);
router.get('/watchlists/:id/stocks', authenticateToken, getWatchlistStocks);

export default router;
