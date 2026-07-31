import express from 'express';
import { getFund, searchFunds, getTopFunds } from '../controllers/fundController.js';

const router = express.Router();

// IMPORTANT: /top must come before /:code to avoid matching 'top' as a code
router.get('/funds/top', getTopFunds);
router.get('/funds/search', searchFunds);
router.get('/funds/:code', getFund);

export default router;
