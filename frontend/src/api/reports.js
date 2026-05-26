import api from './axios';

export const getBill          = (id)          => api.get(`/reports/bill/${id}`);
export const getDailyReport   = (date)        => api.get('/reports/daily',   { params: { date } });
export const getMonthlyReport = (year, month) => api.get('/reports/monthly', { params: { year, month } });
