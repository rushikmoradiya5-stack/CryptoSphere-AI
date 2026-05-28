import express from 'express';
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  updateTargetPrice
} from '../controllers/watchlistController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/',           protect, getWatchlist);
router.post('/',          protect, addToWatchlist);
router.delete('/:coinId', protect, removeFromWatchlist);
router.put('/:coinId',    protect, updateTargetPrice);

export default router;