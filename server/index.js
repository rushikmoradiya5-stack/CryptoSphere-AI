import express          from 'express';
import cors             from 'cors';
import dotenv           from 'dotenv';
import cron             from 'node-cron';
import mongoose         from 'mongoose';
import authRoutes       from './routes/auth.js';
import tradeRoutes      from './routes/trades.js';
import watchlistRoutes  from './routes/watchlist.js';
import aiRoutes         from './routes/ai.js';
import alertRoutes      from './routes/alerts.js';
import errorHandler     from './middleware/errorHandler.js';
import { checkPriceAlerts } from './utils/priceChecker.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes
app.use('/api/auth',      authRoutes);
app.use('/api/trades',    tradeRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/ai',        aiRoutes);
app.use('/api/alerts',    alertRoutes);

app.get('/', (req, res) => {
  res.json({ success: true, message: '🚀 CryptoSphere API Running! (In-Memory Mode)' });
});

// Error handler
app.use(errorHandler);

// Price Alert Cron Job — every 5 minutes
cron.schedule('*/5 * * * *', () => {
  console.log('[Cron] Running price alert check...');
  checkPriceAlerts();
});

// Test immediately on start
setTimeout(() => {
  checkPriceAlerts();
}, 5000);

const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cryptosphere', {
      serverSelectionTimeoutMS: 2500,
      autoIndex: true
    });
    console.log('✅ Connected to MongoDB at localhost');
  } catch (error) {
    console.warn('⚠️ MongoDB unavailable, continuing in in-memory mode:', error.message);
  }
};

connectDatabase();

// ✅ In-Memory Mode — No MongoDB required
console.log('✅ Running with in-memory database fallback (MongoDB optional)');

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});