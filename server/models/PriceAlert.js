import mongoose from 'mongoose';

const priceAlertSchema = new mongoose.Schema({
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true
  },
  coinId:      { type: String, required: true },
  coinName:    { type: String, required: true },
  coinSymbol:  { type: String, required: true },
  coinImage:   { type: String, default: ''    },
  targetPrice: { type: Number, required: true },
  condition: {
    type: String,
    enum: ['ABOVE', 'BELOW'],
    required: true
  },
  isActive:    { type: Boolean, default: true  },
  isTriggered: { type: Boolean, default: false },
  triggeredAt: { type: Date,    default: null  },
  createdAt:   { type: Date,    default: Date.now }
});

export default mongoose.model('PriceAlert', priceAlertSchema);