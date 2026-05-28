import express          from 'express';
import mongoose         from 'mongoose';
import cors             from 'cors';
import dotenv           from 'dotenv';
import cron             from 'node-cron';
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
  res.json({ success: true, message: '🚀 CryptoSphere API Running!' });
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

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected!'))
  .catch((err) => console.log('❌ Failed:', err.message));

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});