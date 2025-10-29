// lib/api.ts
import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Request Interceptor: Add the token to every request
api.interceptors.request.use(
  (config) => {
    // Get token from Zustand store
    const token = useAuthStore.getState().token;
    console.log("token : " , token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle 401/403 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if the error is from our API and is an auth error
    if (error.config?.baseURL === process.env.NEXT_PUBLIC_API_URL &&
        (error.response?.status === 401 || error.response?.status === 403)) 
    {
      // Token is invalid or expired
      console.error('Authentication error. Logging out.');
      
      // Call the logout action from our store
      // We check if the user is already logged out to prevent loops
      if (useAuthStore.getState().user) {
        useAuthStore.getState().logout();
        
        // // Reload to clear state and redirect to login
        // if (typeof window !== 'undefined') {
        //   // Add a query param to show a "session expired" message
        //   window.location.href = '/login?sessionExpired=true';
        // }
      }
    }
    return Promise.reject(error);
  }
);

export default api;