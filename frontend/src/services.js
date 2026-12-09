import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', withCredentials: true, timeout: 10000, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
export function getError(error) { return error.response?.data?.message || 'Unable to connect. Please try again.'; }
