import axiosInstance from './axiosInstance';

export const getAlertsAPI = async () => {
  const response = await axiosInstance.get('/alerts');
  return response.data;
};

export const createAlertAPI = async (alertData) => {
  const response = await axiosInstance.post('/alerts', alertData);
  return response.data;
};

export const deleteAlertAPI = async (alertId) => {
  const response = await axiosInstance.delete(`/alerts/${alertId}`);
  return response.data;
};

export const toggleAlertAPI = async (alertId) => {
  const response = await axiosInstance.put(`/alerts/${alertId}/toggle`);
  return response.data;
};
