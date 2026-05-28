import PriceAlert from '../models/PriceAlert.js';

// ─────────────────────────────────────
// @route  GET /api/alerts
// @access Protected
// ─────────────────────────────────────
export const getAlerts = async (req, res, next) => {
  try {
    const alerts = await PriceAlert.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, alerts });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  POST /api/alerts
// @access Protected
// ─────────────────────────────────────
export const createAlert = async (req, res, next) => {
  try {
    const {
      coinId, coinName, coinSymbol,
      coinImage, targetPrice, condition
    } = req.body;

    if (!coinId || !coinName || !targetPrice || !condition) {
      res.status(400);
      throw new Error('Please provide all required fields');
    }

    if (!['ABOVE', 'BELOW'].includes(condition)) {
      res.status(400);
      throw new Error('Condition must be ABOVE or BELOW');
    }

    const alert = await PriceAlert.create({
      userId: req.user._id,
      coinId,
      coinName,
      coinSymbol,
      coinImage,
      targetPrice,
      condition
    });

    return res.status(201).json({
      success: true,
      message: `Alert set for ${coinName} ${condition} $${targetPrice}`,
      alert
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  DELETE /api/alerts/:id
// @access Protected
// ─────────────────────────────────────
export const deleteAlert = async (req, res, next) => {
  try {
    const alert = await PriceAlert.findOneAndDelete({
      _id:    req.params.id,
      userId: req.user._id
    });

    if (!alert) {
      res.status(404);
      throw new Error('Alert not found');
    }

    return res.status(200).json({
      success: true,
      message: 'Alert deleted'
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  PUT /api/alerts/:id/toggle
// @access Protected
// ─────────────────────────────────────
export const toggleAlert = async (req, res, next) => {
  try {
    const alert = await PriceAlert.findOne({
      _id:    req.params.id,
      userId: req.user._id
    });

    if (!alert) {
      res.status(404);
      throw new Error('Alert not found');
    }

    alert.isActive = !alert.isActive;
    await alert.save();

    return res.status(200).json({
      success: true,
      message: `Alert ${alert.isActive ? 'activated' : 'paused'}`,
      alert
    });
  } catch (error) {
    next(error);
  }
};