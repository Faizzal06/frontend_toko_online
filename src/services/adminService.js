import api from './api';

const adminService = {
    getStats: () => {
        return api.get('/admin/stats');
    },

    getUsers: (params = {}) => {
        return api.get('/admin/users', { params });
    },

    updateUserStatus: (userId, status) => {
        return api.put(`/admin/users/${userId}/status`, { status });
    }
};

export default adminService;
