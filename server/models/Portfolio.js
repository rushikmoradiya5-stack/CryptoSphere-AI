import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    coinId:     { type: String, required: true },
    coinName:   { type: String, required: true },
    coinSymbol: { type: String, required: true },
    coinImage:  { type: String },
    quantity:   { type: Number, required: true, default: 0 },
    avgBuyPrice:{ type: Number, required: true, default: 0 },
    totalInvested:{ type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

// One user can hold one entry per coin
portfolioSchema.index({ userId: 1, coinId: 1 }, { unique: true });

export default mongoose.model('Portfolio', portfolioSchema);