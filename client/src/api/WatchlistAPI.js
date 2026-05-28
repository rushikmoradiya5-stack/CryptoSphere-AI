import axiosInstance from './axiosInstance';

export const getWatchlistAPI = async () => {
  const response = await axiosInstance.get('/watchlist');
  return response.data;
};

export const addToWatchlistAPI = async (coinData) => {
  const response = await axiosInstance.post('/watchlist', coinData);
  return response.data;
};

export const removeFromWatchlistAPI = async (coinId) => {
  const response = await axiosInstance.delete(`/watchlist/${coinId}`);
  return response.data;
};

export const updateTargetPriceAPI = async (coinId, targetPrice) => {
  const response = await axiosInstance.put(`/watchlist/${coinId}`, { targetPrice });
  return response.data;
};