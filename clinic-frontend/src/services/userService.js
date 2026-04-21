import api from './api';

export const userService = {
    getProfile: () => api.get('/users/me'),
    updateProfile: (data) => api.put('/users/me', data),
    uploadProfileImage: (formData) =>
        api.post('/users/me/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    // Admin only
    getAllUsers: (params) => api.get('/users', { params }),
    createStaff: (data) => api.post('/users/staff', data),
    activateUser: (uuid) => api.put(`/users/${uuid}/activate`),
    deactivateUser: (uuid) => api.put(`/users/${uuid}/deactivate`),
    deleteUser: (uuid) => api.delete(`/users/${uuid}`),
    // Receptionist / Admin
    getAllPatients: () => api.get('/users/patients'),
};
