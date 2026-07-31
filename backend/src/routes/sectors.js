import express from 'express';
import { getSectors, getSectorDetail } from '../controllers/sectorController.js';

const router = express.Router();

router.get('/sectors', getSectors);
router.get('/sectors/:sector', getSectorDetail);

export default router;
