import api from './client';

export const promoService = {
  getAll: () => api.get('/promos'),
  create: (data) => api.post('/promos', data),
  validate: (code) => api.post(`/promos/validate?code=${code}`)
};
