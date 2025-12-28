import api from './api';

const orderService = {
    createOrder: (orderData) => {
        return api.post('/orders/create', orderData);
    },

    getMyOrders: (params = {}) => {
        return api.get('/orders/my-orders', { params });
    },

    getOrderById: (id) => {
        return api.get(`/orders/${id}`);
    },

    uploadPaymentProof: (orderId, formData) => {
        return api.post(`/orders/upload-payment/${orderId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

    // Admin endpoints
    getAllOrders: (params = {}) => {
        return api.get('/orders/admin/all', { params });
    },

    updateOrderStatus: (orderId, status, adminNotes = '') => {
        return api.put(`/orders/status/${orderId}`, { status, admin_notes: adminNotes });
    }
};

export default orderService;
