import api from './client';

export const paymentService = {
  createSession: (data) => api.post('/payments/create-session', data)
};
