import api from './api';

export const authService = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    verifyEmail: (token) => api.get(`/auth/verify-email?token=${token}`),
    forgotPassword: (data) => api.post('/auth/forgot-password', data),
    resetPassword: (data) => api.post('/auth/reset-password', data),
    refreshToken: (refreshToken) =>
        api.post('/auth/refresh-token', null, {
            headers: { 'X-Refresh-Token': refreshToken },
        }),
};
