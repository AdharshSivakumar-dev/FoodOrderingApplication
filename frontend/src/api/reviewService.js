import api from './client';

export const reviewService = {
  getByRestaurant: (restaurantId, params) => api.get(`/restaurants/${restaurantId}/reviews`, { params }),
  create: (restaurantId, data) => api.post(`/restaurants/${restaurantId}/reviews`, data)
};
