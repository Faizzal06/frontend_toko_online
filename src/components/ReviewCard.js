import React from 'react';

const ReviewCard = ({ review }) => {
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, index) => (
            <span key={index} className={`star ${index < rating ? 'filled' : ''}`}>
                ★
            </span>
        ));
    };

    return (
        <div className="review-card">
            <div className="review-header">
                <div className="review-user">
                    <div className="review-avatar">
                        {review.User?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                        <div className="review-name">{review.User?.name || 'Anonymous'}</div>
                        <div className="review-date">{formatDate(review.created_at)}</div>
                    </div>
                </div>
                <div className="stars">
                    {renderStars(review.rating)}
                </div>
            </div>
            {review.comment && (
                <p className="review-comment">{review.comment}</p>
            )}
        </div>
    );
};

export default ReviewCard;
