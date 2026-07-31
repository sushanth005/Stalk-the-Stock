import express from 'express';
import { getGlossary, getTerm } from '../controllers/glossaryController.js';

const router = express.Router();

router.get('/glossary', getGlossary);
router.get('/glossary/:term', getTerm);

export default router;
