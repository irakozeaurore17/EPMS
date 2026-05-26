import api from './axios';

export const getCars    = ()         => api.get('/cars');
export const createCar  = (data)     => api.post('/cars', data);
export const updateCar  = (id, data) => api.put(`/cars/${id}`, data);
export const deleteCar  = (id)       => api.delete(`/cars/${id}`);
