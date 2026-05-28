import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coinId: {
    type: String,
    required: true
  },
  coinName: {
    type: String,
    required: true
  },
  coinSymbol: {
    type: String,
    required: true
  },
  coinImage: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true,
    min: [0.000001, 'Quantity must be greater than 0']
  },
  buyPrice: {
    type: Number,
    required: true
  },
  sellPrice: {
    type: Number,
    default: null
  },
  profitLoss: {
    type: Number,
    default: null
  },
  profitLossPercent: {
    type: Number,
    default: null
  },
  tradeType: {
    type: String,
    enum: ['BUY', 'SELL'],
    required: true
  },
  status: {
    type: String,
    enum: ['OPEN', 'CLOSED'],
    default: 'OPEN'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Trade', tradeSchema);