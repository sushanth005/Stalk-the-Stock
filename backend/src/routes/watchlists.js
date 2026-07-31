import express from 'express';
import {
  getWatchlists,
  createWatchlist,
  updateWatchlist,
  deleteWatchlist,
  getWatchlistStocks,
} from '../controllers/watchlistController.js';

const router = express.Router();

router.get('/watchlists', getWatchlists);
router.post('/watchlists', createWatchlist);
router.put('/watchlists/:id', updateWatchlist);
router.delete('/watchlists/:id', deleteWatchlist);
router.get('/watchlists/:id/stocks', getWatchlistStocks);

export default router;
