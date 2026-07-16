import axios from 'axios';
import PriceAlert from '../models/PriceAlert.js';
import User from '../models/User.js';
import { sendPriceAlertEmail } from './emailService.js';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

// ─────────────────────────────────────
// Fetch live prices from CoinGecko
// ─────────────────────────────────────
const fetchLivePrices = async (coinIds) => {
  try {
    const ids = coinIds.join(',');
    const response = await axios.get(`${COINGECKO_BASE}/simple/price`, {
      params: {
        ids: ids,
        vs_currencies: 'usd'
      }
    });
    return response.data;
  } catch (err) {
    console.error('[PriceChecker] Error fetching prices:', err.message);
    return {};
  }
};

// ─────────────────────────────────────
// Check all active alerts
// ─────────────────────────────────────
export const checkPriceAlerts = async () => {
  try {
    console.log('[PriceChecker] Checking price alerts...');

    // Get all active untriggered alerts
    const alerts = await PriceAlert.find({
      isActive: true,
      isTriggered: false
    });

    if (alerts.length === 0) {
      console.log('[PriceChecker] No active alerts found.');
      return;
    }

    // Get unique coin IDs
    const coinIds = [...new Set(alerts.map((a) => a.coinId))];
    const livePrices = await fetchLivePrices(coinIds);

    // Check each alert
    for (const alert of alerts) {
      const priceData = livePrices[alert.coinId];
      const currentPrice = priceData?.usd;

      if (!currentPrice) continue;

      let triggered = false;

      if (alert.condition === 'ABOVE' && currentPrice >= alert.targetPrice) {
        triggered = true;
      }
      if (alert.condition === 'BELOW' && currentPrice <= alert.targetPrice) {
        triggered = true;
      }

      if (triggered) {
        console.log(`[PriceChecker] Alert triggered: ${alert.coinSymbol} ${alert.condition} $${alert.targetPrice}`);

        // Get user email
        const user = await User.findById(alert.userId);
        if (user) {
          // Send email (silently skip if email not configured)
          try {
            await sendPriceAlertEmail({
              toEmail: user.email,
              userName: user.name,
              coinName: alert.coinName,
              coinSymbol: alert.coinSymbol,
              targetPrice: alert.targetPrice,
              currentPrice: currentPrice,
              condition: alert.condition
            });
          } catch (emailErr) {
            console.log('[PriceChecker] Email skipped (not configured):', emailErr.message);
          }
        }

        // Mark alert as triggered
        await PriceAlert.findByIdAndUpdate(alert._id, {
          isTriggered: true,
          isActive: false,
          triggeredAt: new Date()
        });
      }
    }

    console.log('[PriceChecker] Done checking alerts.');
  } catch (err) {
    console.error('[PriceChecker] Error:', err.message);
  }
};