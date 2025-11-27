import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(req => {
  const token = localStorage.getItem('ucpg_token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});
export default api;
