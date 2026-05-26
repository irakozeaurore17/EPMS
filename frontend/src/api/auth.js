import api from './axios';

export const login         = (credentials) => api.post('/auth/login',          credentials);
export const register      = (credentials) => api.post('/auth/register',        credentials);
export const resetPassword = (data)        => api.post('/auth/reset-password',  data);
