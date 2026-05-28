import Watchlist from '../models/Watchlist.js';

// @route  GET /api/watchlist
// @desc   Get user's watchlist
// @access Protected
export const getWatchlist = async (req, res, next) => {
  try {
    const items = await Watchlist.find({ userId: req.user._id }).sort({ addedAt: -1 });
    return res.status(200).json({
      success: true,
      watchlist: items
    });
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/watchlist
// @desc   Add a coin to watchlist
// @access Protected
export const addToWatchlist = async (req, res, next) => {
  try {
    const { coinId, coinName, coinSymbol, coinImage } = req.body;

    if (!coinId || !coinName || !coinSymbol) {
      res.status(400);
      throw new Error('Please provide coinId, coinName, and coinSymbol');
    }

    // Check if already exists in watchlist
    const existing = await Watchlist.findOne({ userId: req.user._id, coinId });
    if (existing) {
      res.status(400);
      throw new Error('Coin is already in watchlist');
    }

    const item = await Watchlist.create({
      userId: req.user._id,
      coinId,
      coinName,
      coinSymbol,
      coinImage: coinImage || '',
      targetPrice: null
    });

    return res.status(201).json({
      success: true,
      message: `${coinName} added to watchlist`,
      item
    });
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/watchlist/:coinId
// @desc   Remove a coin from watchlist
// @access Protected
export const removeFromWatchlist = async (req, res, next) => {
  try {
    const { coinId } = req.params;

    const item = await Watchlist.findOneAndDelete({ userId: req.user._id, coinId });
    if (!item) {
      res.status(404);
      throw new Error('Coin not found in watchlist');
    }

    return res.status(200).json({
      success: true,
      message: 'Removed from watchlist'
    });
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/watchlist/:coinId
// @desc   Update target price for a coin in watchlist
// @access Protected
export const updateTargetPrice = async (req, res, next) => {
  try {
    const { coinId } = req.params;
    const { targetPrice } = req.body;

    if (targetPrice === undefined) {
      res.status(400);
      throw new Error('Please provide targetPrice');
    }

    // Parse target price: if it is empty/null/falsy, set to null, else float
    const parsedTargetPrice = (targetPrice === '' || targetPrice === null) ? null : parseFloat(targetPrice);

    const item = await Watchlist.findOneAndUpdate(
      { userId: req.user._id, coinId },
      { targetPrice: parsedTargetPrice },
      { new: true }
    );

    if (!item) {
      res.status(404);
      throw new Error('Coin not found in watchlist');
    }

    return res.status(200).json({
      success: true,
      message: parsedTargetPrice !== null 
        ? `Target price updated to $${parsedTargetPrice}`
        : 'Target price cleared',
      item
    });
  } catch (error) {
    next(error);
  }
};
