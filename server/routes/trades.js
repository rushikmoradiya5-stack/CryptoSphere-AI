import express from 'express';
import {
  buyCoin,
  sellCoin,
  getTradeHistory,
  getPortfolio,
  getBalance
} from '../controllers/tradeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes are protected
router.post('/buy',          protect, buyCoin);
router.post('/sell',         protect, sellCoin);
router.get('/history',       protect, getTradeHistory);
router.get('/portfolio',     protect, getPortfolio);
router.get('/balance',       protect, getBalance);

export default router;