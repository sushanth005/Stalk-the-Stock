import stockRouter from './stock.js';
import fundRouter from './funds.js';
import sectorRouter from './sectors.js';
import glossaryRouter from './glossary.js';
import watchlistRouter from './watchlists.js';
import authRouter from './auth.js';
import { Router } from 'express';

const router = Router();

router.use('/', stockRouter);
router.use('/', fundRouter);
router.use('/', sectorRouter);
router.use('/', glossaryRouter);
router.use('/', watchlistRouter);
router.use('/auth', authRouter);

export default router;
