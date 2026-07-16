import axios from 'axios';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

const fallbackCoins = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    current_price: 64800,
    price_change_percentage_24h: 1.24,
    market_cap: 1280000000000,
    total_volume: 26000000000,
    market_cap_rank: 1
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    current_price: 3420,
    price_change_percentage_24h: -0.68,
    market_cap: 410000000000,
    total_volume: 18000000000,
    market_cap_rank: 2
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 158,
    price_change_percentage_24h: 2.48,
    market_cap: 74000000000,
    total_volume: 3600000000,
    market_cap_rank: 5
  }
];

const fallbackGlobal = {
  active_cryptocurrencies: 1200,
  total_market_cap: { usd: 2600000000000 },
  total_volume: { usd: 120000000000 },
  market_cap_percentage: { btc: 52.4, eth: 17.8 }
};

const coinGecko = axios.create({
  baseURL: COINGECKO_BASE,
  timeout: 10000
});

// Simple cache to avoid hitting rate limit
const cache = {};
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

const getCached = async (key, fetchFn) => {
  const now = Date.now();
  if (cache[key] && (now - cache[key].timestamp) < CACHE_DURATION) {
    console.log(`[Cache] Returning cached data for: ${key}`);
    return cache[key].data;
  }
  const data = await fetchFn();
  cache[key] = { data, timestamp: now };
  return data;
};

// Get top 100 coins
export const getTopCoins = async (page = 1, perPage = 50) => {
  return getCached(`topCoins_${page}`, async () => {
    try {
      const response = await coinGecko.get('/coins/markets', {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: perPage,
          page,
          sparkline: false,
          price_change_percentage: '24h'
        }
      });
      return response.data;
    } catch (error) {
      console.warn('[CoinGecko] Falling back to demo market data:', error.message);
      return fallbackCoins;
    }
  });
};

// Get single coin details
export const getCoinDetails = async (coinId) => {
  return getCached(`coin_${coinId}`, async () => {
    const response = await coinGecko.get(`/coins/${coinId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false
      }
    });
    return response.data;
  });
};

// Get OHLC candle data
export const getCoinOHLC = async (coinId, days = 7) => {
  return getCached(`ohlc_${coinId}_${days}`, async () => {
    const response = await coinGecko.get(`/coins/${coinId}/ohlc`, {
      params: { vs_currency: 'usd', days }
    });
    return response.data;
  });
};

// Get coin price history
export const getCoinHistory = async (coinId, days = 7) => {
  return getCached(`history_${coinId}_${days}`, async () => {
    const response = await coinGecko.get(`/coins/${coinId}/market_chart`, {
      params: {
        vs_currency: 'usd',
        days,
        interval: days <= 1 ? 'hourly' : 'daily'
      }
    });
    return response.data;
  });
};

// Search coins
export const searchCoins = async (query) => {
  const response = await coinGecko.get('/search', {
    params: { query }
  });
  return response.data.coins;
};

// Get trending coins
export const getTrendingCoins = async () => {
  return getCached('trending', async () => {
    const response = await coinGecko.get('/search/trending');
    return response.data.coins;
  });
};

// Get global market data
export const getGlobalData = async () => {
  return getCached('global', async () => {
    const response = await coinGecko.get('/global');
    return response.data.data;
  });
};