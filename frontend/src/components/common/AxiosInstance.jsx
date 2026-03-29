import axios from 'axios';
import { getApiBaseUrl } from '../../utils/apiBase';

const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = error;
    if (!normalizedError.message && error?.response?.data?.message) {
      normalizedError.message = error.response.data.message;
    }
    return Promise.reject(normalizedError);
  }
);

export default axiosInstance;
