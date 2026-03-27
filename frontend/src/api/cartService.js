import api from './client';

export const cartService = {
  getCart: () => api.get('/cart'),
  addItem: (data) => api.post('/cart/add', data),
  updateItem: (id, quantity) => api.put(`/cart/update/${id}`, { quantity }),
  removeItem: (id) => api.delete(`/cart/remove/${id}`),
  clearCart: () => api.delete('/cart/clear')
};
