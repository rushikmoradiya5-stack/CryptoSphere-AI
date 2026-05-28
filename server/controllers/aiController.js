import axios from 'axios';
import Trade from '../models/Trade.js';
import User  from '../models/User.js';

const AI_SERVICE_URL = 'http://127.0.0.1:8001';

// ─────────────────────────────────────
// @route  POST /api/ai/analyze
// @access Protected
// ─────────────────────────────────────
export const analyzeUser = async (req, res, next) => {
  try {
    // Get user trades and balance
    const trades = await Trade.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(100);

    const user   = await User.findById(req.user._id);
    const balance = user.usdtBalance;

    // Send to Python AI service
    const aiResponse = await axios.post(`${AI_SERVICE_URL}/analyze`, {
      trades:  trades,
      balance: balance
    });

    const result = aiResponse.data.data;

    // Update user emotion score in MongoDB
    await User.findByIdAndUpdate(req.user._id, {
      emotionScore: result.emotionScore
    });

    return res.status(200).json({
      success: true,
      data:    result
    });

  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────
// @route  POST /api/ai/chat
// @access Protected
// ─────────────────────────────────────
export const chatWithAI = async (req, res, next) => {
  try {
    const { message } = req.body;
    const user        = await User.findById(req.user._id);

    // Fallback to client's sent values if DB score isn't set
    const dbScore = user?.emotionScore;
    const clientScore = req.body.emotionScore;
    const finalScore = (dbScore !== undefined && dbScore !== null && dbScore !== 0) 
      ? dbScore 
      : (clientScore !== undefined ? clientScore : 100);

    const aiResponse = await axios.post(`${AI_SERVICE_URL}/chat`, {
      message,
      userContext: {
        emotionScore:   finalScore,
        riskLevel:      req.body.riskLevel    || 'Low',
        fomoCount:      req.body.fomoCount    || 0,
        panicSellCount: req.body.panicSellCount || 0,
        patternFlags:   req.body.patternFlags || []
      }
    });

    return res.status(200).json({
      success:  true,
      response: aiResponse.data.response
    });

  } catch (error) {
    next(error);
  }
};