import express from 'express';
import {
  getAlerts,
  createAlert,
  deleteAlert,
  toggleAlert
} from '../controllers/alertController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/',              protect, getAlerts);
router.post('/',             protect, createAlert);
router.delete('/:id',        protect, deleteAlert);
router.put('/:id/toggle',    protect, toggleAlert);

export default router;