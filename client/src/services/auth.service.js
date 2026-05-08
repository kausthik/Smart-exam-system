import api from '@/api/axios';

/**
 * All auth-related HTTP calls.
 * Components and hooks import from here — never import axios directly.
 */

export const authService = {
  register: (data)                    => api.post('/auth/register', data),
  login:    ({ email, password })     => api.post('/auth/login', { email, password }),
  getMe:    ()                        => api.get('/auth/me'),
  updateProfile: (data)               => api.put('/auth/profile', data),
  changePassword: (data)              => api.put('/auth/password', data),
};
