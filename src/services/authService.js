import api from './api';

const authService = {
    register: (userData) => {
        return api.post('/auth/register', userData);
    },

    login: (email, password) => {
        return api.post('/auth/login', { email, password });
    },

    getProfile: () => {
        return api.get('/auth/me');
    }
};

export default authService;
