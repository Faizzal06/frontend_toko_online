import api from './api';

const cartService = {
    getCart: () => {
        return api.get('/cart');
    },

    addToCart: (productId, quantity = 1) => {
        return api.post('/cart/add', { product_id: productId, quantity });
    },

    updateCart: (cartItemId, quantity) => {
        return api.put(`/cart/update/${cartItemId}`, { quantity });
    },

    removeFromCart: (cartItemId) => {
        return api.delete(`/cart/remove/${cartItemId}`);
    }
};

export default cartService;
