import api from './api';

const productService = {
    getAllProducts: (params = {}) => {
        return api.get('/products', { params });
    },

    getProductById: (id) => {
        return api.get(`/products/${id}`);
    },

    getProductsByCategory: (category, params = {}) => {
        return api.get(`/products/category/${category}`, { params });
    },

    createProduct: (formData) => {
        return api.post('/products', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

    updateProduct: (id, formData) => {
        return api.put(`/products/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

    deleteProduct: (id) => {
        return api.delete(`/products/${id}`);
    }
};

export default productService;
