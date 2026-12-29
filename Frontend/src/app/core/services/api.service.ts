import axios from 'axios';
import { environment } from '../../../environments/environment';
import { getAccessTokenForRequest } from './auth-tokens';

const api = axios.create({
  baseURL: environment.apiUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  async (config) => {
    const authEndpoint = /\/auth\/auth\/(login|register|refresh|logout)$/i.test(config.url ?? '');
    if (authEndpoint) return config;

    const token = await getAccessTokenForRequest();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;