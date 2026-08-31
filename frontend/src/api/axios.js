import axios from 'axios';

const api = axios.create({
  baseURL: `http://${window.location.hostname}:8000/api/v1`,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token') || window.__token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Never try to refresh for auth endpoints — prevents "Refresh token missing" leak
    const isAuthEndpoint = originalRequest?.url?.includes('/auth/');
    
    // Only retry 401 once per request, and not for auth endpoints
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      
      try {
        const { data } = await axios.post(
          `http://${window.location.hostname}:8000/api/v1/auth/refresh`,
          {},
          { withCredentials: true }
        );
        
        window.__token = data.access_token;
        localStorage.setItem('access_token', data.access_token);
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed — clear tokens silently
        localStorage.removeItem('access_token');
        window.__token = null;
        
        // Only redirect if not already on auth/landing pages
        const path = window.location.pathname;
        if (path !== '/login' && path !== '/signup' && path !== '/') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
