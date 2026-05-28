import Trade     from '../models/Trade.js';
import Portfolio from '../models/Portfolio.js';
import User      from '../models/User.js';

// ─────────────────────────────────────
// @route  POST /api/trades/buy
// @desc   Buy a crypto coin
// @access Protected
// ─────────────────────────────────────
export const buyCoin = async (req, res, next) => {
  try {
    const {
      coinId,
      coinName,
      coinSymbol,
      coinImage,
      quantity,
      currentPrice
    } = req.body;

    // Validate fields
    if (!coinId || !coinName || !quantity || !currentPrice) {
      res.status(400);
      throw new Error('Please provide all required fields');
    }

    if (quantity <= 0) {
      res.status(400);
      throw new Error('Quantity must be greater than 0');
    }

    // Calculate total cost
    const totalCost = quantity * currentPrice;

    // Get user and check balance
    const user = await User.findById(req.user._id);
    if (user.usdtBalance < totalCost) {
      res.status(400);
      throw new Error(`Insufficient balance. You need $${totalCost.toFixed(2)} but have $${user.usdtBalance.toFixed(2)}`);
    }

    // Deduct balance from user
    user.usdtBalance = user.usdtBalance - totalCost;
    await user.save();

    // Create trade record
    const trade = await Trade.create({
      userId:      req.user._id,
      coinId,
      coinName,
      coinSymbol,
      coinImage,
      quantity,
      buyPrice:    currentPrice,
      tradeType:   'BUY',
      status:      'OPEN'
    });

    // Update portfolio
    const existingHolding = await Portfolio.findOne({
      userId: req.user._id,
      coinId
    });

    if (existingHolding) {
      // Update existing holding with new average price
      const totalQty      = existingHolding.quantity + quantity;
      const totalInvested = existingHolding.totalInvested + totalCost;
      const avgPrice      = totalInvested / totalQty;

      existingHolding.quantity      = totalQty;
      existingHolding.avgBuyPrice   = avgPrice;
      existingHolding.totalInvested = totalInvested;
      existingHolding.updatedAt     = Date.now();
      await existingHolding.save();
    } else {
      // Create new portfolio entry
      await Portfolio.create({
        userId:       req.user._id,
        coinId,
        coinName,
        coinSymbol,
        coinImage,
        quantity,
        avgBuyPrice:  currentPrice,
        totalInvested: totalCost
      });
    }

    return res.status(201).json({
      success: true,
      message: `Successfully bought ${quantity} ${coinSymbol}`,
      trade,
      newBalance: user.usdtBalance
    });

  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  POST /api/trades/sell
// @desc   Sell a crypto coin
// @access Protected
// ─────────────────────────────────────
export const sellCoin = async (req, res, next) => {
  try {
    const {
      coinId,
      coinSymbol,
      quantity,
      currentPrice
    } = req.body;

    if (!coinId || !quantity || !currentPrice) {
      res.status(400);
      throw new Error('Please provide all required fields');
    }

    // Check portfolio holding
    const holding = await Portfolio.findOne({
      userId: req.user._id,
      coinId
    });

    if (!holding) {
      res.status(400);
      throw new Error(`You don't own any ${coinSymbol}`);
    }

    if (holding.quantity < quantity) {
      res.status(400);
      throw new Error(`Insufficient holdings. You have ${holding.quantity} ${coinSymbol}`);
    }

    // Calculate P&L
    const sellTotal  = quantity * currentPrice;
    const costBasis  = quantity * holding.avgBuyPrice;
    const profitLoss = sellTotal - costBasis;
    const profitLossPercent = ((profitLoss / costBasis) * 100);

    // Update user balance
    const user = await User.findById(req.user._id);
    user.usdtBalance = user.usdtBalance + sellTotal;
    await user.save();

    // Create sell trade record
    const trade = await Trade.create({
      userId:    req.user._id,
      coinId,
      coinName:  holding.coinName,
      coinSymbol,
      coinImage: holding.coinImage,
      quantity,
      buyPrice:  holding.avgBuyPrice,
      sellPrice: currentPrice,
      profitLoss,
      profitLossPercent,
      tradeType: 'SELL',
      status:    'CLOSED'
    });

    // Update portfolio
    holding.quantity      = holding.quantity - quantity;
    holding.totalInvested = holding.totalInvested - costBasis;

    if (holding.quantity <= 0) {
      // Remove holding if fully sold
      await Portfolio.deleteOne({ _id: holding._id });
    } else {
      await holding.save();
    }

    return res.status(200).json({
      success: true,
      message: `Successfully sold ${quantity} ${coinSymbol}`,
      trade,
      profitLoss,
      profitLossPercent,
      newBalance: user.usdtBalance
    });

  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  GET /api/trades/history
// @desc   Get user trade history
// @access Protected
// ─────────────────────────────────────
export const getTradeHistory = async (req, res, next) => {
  try {
    const trades = await Trade.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      count: trades.length,
      trades
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  GET /api/trades/portfolio
// @desc   Get user portfolio holdings
// @access Protected
// ─────────────────────────────────────
export const getPortfolio = async (req, res, next) => {
  try {
    const holdings = await Portfolio.find({ userId: req.user._id });

    return res.status(200).json({
      success: true,
      count: holdings.length,
      holdings
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  GET /api/trades/balance
// @desc   Get user USDT balance
// @access Protected
// ─────────────────────────────────────
export const getBalance = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('usdtBalance');
    return res.status(200).json({
      success: true,
      balance: user.usdtBalance
    });
  } catch (error) {
    next(error);
  }
};