import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { DeviceEventEmitter } from 'react-native';

// Set this to your computer's local IP on Wi-Fi (e.g. 192.168.x.x)
export const BACKEND_URL = 'http://10.241.226.156:8000';

const api = axios.create({
  baseURL: BACKEND_URL,
  timeout: 10000,
});

api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('subly_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token globally and emit event for AuthContext to pick up
      await SecureStore.deleteItemAsync('subly_token');
      DeviceEventEmitter.emit('auth.unauthorized');
    }
    return Promise.reject(error);
  }
);

export default api;
