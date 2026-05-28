import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coinId:      { type: String, required: true },
  coinName:    { type: String, required: true },
  coinSymbol:  { type: String, required: true },
  coinImage:   { type: String, default: '' },
  targetPrice: { type: Number, default: null },
  addedAt:     { type: Date, default: Date.now }
});

// One coin per user in watchlist
watchlistSchema.index({ userId: 1, coinId: 1 }, { unique: true });

export default mongoose.model('Watchlist', watchlistSchema);