import api from './axios';

export const getPayments   = ()     => api.get('/payments');
export const createPayment = (data) => api.post('/payments', data);
