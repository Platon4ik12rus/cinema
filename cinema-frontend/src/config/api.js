export const API_BASE = 'http://127.0.0.1:5000';

export const adminHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};
