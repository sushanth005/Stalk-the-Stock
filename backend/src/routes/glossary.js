import express from 'express';
import { getGlossary, getTerm, explainGlossary } from '../controllers/glossaryController.js';

const router = express.Router();

router.get('/glossary', getGlossary);
router.get('/glossary/:term', getTerm);
router.post('/glossary/explain', explainGlossary);

export default router;
