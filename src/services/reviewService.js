import api from './api';

const reviewService = {
    createReview: (reviewData) => {
        return api.post('/reviews', reviewData);
    },

    getProductReviews: (productId) => {
        return api.get(`/reviews/product/${productId}`);
    },

    // Admin endpoints
    getPendingReviews: () => {
        return api.get('/reviews/pending');
    },

    approveReview: (reviewId) => {
        return api.put(`/reviews/approve/${reviewId}`);
    },

    rejectReview: (reviewId) => {
        return api.delete(`/reviews/${reviewId}`);
    }
};

export default reviewService;
