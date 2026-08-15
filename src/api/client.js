import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ps_token');
  const role = localStorage.getItem('ps_role');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers['x-role'] = role || 'user';
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err?.response?.data?.message || err?.message || 'Something went wrong';
    return Promise.reject({ ...err, message });
  }
);

export default api;