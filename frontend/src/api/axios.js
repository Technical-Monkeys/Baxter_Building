import axios from 'axios';

// Reusable Axios client pointing to our backend URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Runs automatically BEFORE every outgoing request to attach the user's JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('baxter_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;