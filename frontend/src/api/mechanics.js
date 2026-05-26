import api from './axios';

export const getMechanics   = ()     => api.get('/mechanics');
export const createMechanic = (data) => api.post('/mechanics', data);
