import axiosInstance from './axiosInstance';

// Buy a coin
export const buyCoinsAPI = async (tradeData) => {
  const response = await axiosInstance.post('/trades/buy', tradeData);
  return response.data;
};

// Sell a coin
export const sellCoinsAPI = async (tradeData) => {
  const response = await axiosInstance.post('/trades/sell', tradeData);
  return response.data;
};

// Get trade history
export const getTradeHistoryAPI = async () => {
  const response = await axiosInstance.get('/trades/history');
  return response.data;
};

// Get portfolio holdings
export const getPortfolioAPI = async () => {
  const response = await axiosInstance.get('/trades/portfolio');
  return response.data;
};

// Get USDT balance
export const getBalanceAPI = async () => {
  const response = await axiosInstance.get('/trades/balance');
  return response.data;
};