import axiosInstance from './axiosInstance';

// Trigger psychology analysis
export const analyzeAPI = async () => {
  const response = await axiosInstance.post('/ai/analyze');
  return response.data;
};

// Chat with AI
export const chatAPI = async (message, userContext) => {
  const response = await axiosInstance.post('/ai/chat', {
    message,
    ...userContext
  });
  return response.data;
};