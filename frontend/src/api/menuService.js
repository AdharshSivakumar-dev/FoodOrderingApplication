import api from './client';

export const menuService = {
  getByRestaurant: (restaurantId) => api.get(`/restaurants/${restaurantId}/menu`),
  create: (data) => api.post('/menu-items', data),
  update: (id, data) => api.patch(`/menu-items/${id}`, data),
  delete: (id) => api.delete(`/menu-items/${id}`)
};
