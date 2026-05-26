import api from './axios';

export const getServiceRecords    = ()         => api.get('/service-records');
export const getServiceRecord     = (id)       => api.get(`/service-records/${id}`);
export const createServiceRecord  = (data)     => api.post('/service-records', data);
export const updateServiceRecord  = (id, data) => api.put(`/service-records/${id}`, data);
export const deleteServiceRecord  = (id)       => api.delete(`/service-records/${id}`);
