import axios from 'axios';
import Trade from '../models/Trade.js';
import User  from '../models/User.js';

const AI_SERVICE_URL = 'http://127.0.0.1:8001';

const buildFallbackAnalysis = (trades = [], balance = 10000) => {
  const tradeCount = trades.length;
  const riskLevel = tradeCount > 8 ? 'High' : tradeCount > 4 ? 'Medium' : 'Low';
  const emotionScore = Math.max(35, Math.min(95, 82 - tradeCount * 2 + (balance > 20000 ? 3 : -2)));
  return {
    emotionScore,
    riskLevel,
    fomoCount: Math.max(0, tradeCount - 2),
    panicSellCount: tradeCount > 4 ? Math.min(3, Math.floor(tradeCount / 3)) : 0,
    patternFlags: tradeCount > 4 ? ['revenge_trading', 'overtrading'] : [],
    suggestion: 'Keep position sizes disciplined and avoid impulsive entries after losses.',
    patterns: [
      {
        pattern: 'risk_management',
        severity: riskLevel === 'High' ? 'High' : 'Medium',
        description: 'Your recent behavior suggests you may be reacting emotionally to short-term swings.',
        penalty: 6
      }
    ]
  };
};

const buildFallbackChatResponse = (message, finalScore) => {
  const normalized = message.toLowerCase();
  if (normalized.includes('fomo')) {
    return 'FOMO usually shows up when you chase price after a sharp move. A simple rule is to wait for a pullback and only enter if your thesis still holds.';
  }
  if (normalized.includes('risk')) {
    return `Your current sentiment score is ${finalScore}. A practical next step is to cap each trade at a small percentage of your account and avoid averaging into a loss.`;
  }
  if (normalized.includes('revenge')) {
    return 'Revenge trading is often the result of trying to recover losses too quickly. Step away for a few minutes and review your setup before re-entering.';
  }
  return 'I can help you stay calm and systematic. Focus on your plan, protect your risk, and avoid trading based on emotion alone.';
};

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

    let result;
    try {
      const aiResponse = await axios.post(`${AI_SERVICE_URL}/analyze`, {
        trades,
        balance
      });
      result = aiResponse.data.data;
    } catch (error) {
      console.warn('[AI] Python service unavailable, using fallback analysis:', error.message);
      result = buildFallbackAnalysis(trades, balance);
    }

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

    let responseText;
    try {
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
      responseText = aiResponse.data.response;
    } catch (error) {
      console.warn('[AI Chat] Python service unavailable, using fallback reply:', error.message);
      responseText = buildFallbackChatResponse(message, finalScore);
    }

    return res.status(200).json({
      success:  true,
      response: responseText
    });

  } catch (error) {
    next(error);
  }
};