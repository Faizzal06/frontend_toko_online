import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import reviewService from '../../services/reviewService';
import { toast } from 'react-toastify';

const AdminReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const response = await reviewService.getPendingReviews();
            setReviews(response.data.reviews || []);
        } catch (err) {
            console.error('Failed to fetch reviews:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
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

    const handleApprove = async (id) => {
        try {
            await reviewService.approveReview(id);
            toast.success('Review berhasil disetujui!');
            fetchReviews();
        } catch (err) {
            toast.error('Gagal menyetujui review');
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Yakin ingin menolak review ini?')) return;
        try {
            await reviewService.rejectReview(id);
            toast.success('Review berhasil ditolak!');
            fetchReviews();
        } catch (err) {
            toast.error('Gagal menolak review');
        }
    };

    if (loading) {
        return <LoadingSpinner text="Memuat review..." />;
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Moderasi Review</h1>
                <p className="page-subtitle">{reviews.length} review menunggu persetujuan</p>
            </div>

            {reviews.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">✅</div>
                    <h3 className="empty-state-title">Tidak ada review pending</h3>
                    <p className="empty-state-text">Semua review sudah dimoderasi</p>
                </div>
            ) : (
                <div className="flex flex-col gap-lg">
                    {reviews.map(review => (
                        <div key={review.id} className="card p-lg">
                            <div className="flex justify-between items-start gap-lg">
                                <div className="flex-1">
                                    <div className="flex items-center gap-md mb-md">
                                        <div className="review-avatar">
                                            {review.User?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium">{review.User?.name}</p>
                                            <p className="text-sm text-muted">{formatDate(review.created_at)}</p>
                                        </div>
                                    </div>

                                    <div className="mb-md p-md" style={{ background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                                        <p className="text-sm text-muted mb-xs">Produk:</p>
                                        <p className="font-medium">{review.Product?.name}</p>
                                    </div>

                                    <div className="stars mb-md">{renderStars(review.rating)}</div>

                                    {review.comment && (
                                        <p className="text-secondary">{review.comment}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-sm">
                                    <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleApprove(review.id)}
                                    >
                                        ✓ Setujui
                                    </button>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleReject(review.id)}
                                    >
                                        ✕ Tolak
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminReviews;
