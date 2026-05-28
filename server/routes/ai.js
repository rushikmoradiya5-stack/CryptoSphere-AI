import express from 'express';
import { analyzeUser, chatWithAI } from '../controllers/aiController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/analyze', protect, analyzeUser);
router.post('/chat',    protect, chatWithAI);

export default router;