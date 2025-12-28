import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ReviewCard from '../components/ReviewCard';
import LoadingSpinner from '../components/LoadingSpinner';
import productService from '../services/productService';
import reviewService from '../services/reviewService';
import { getImageUrl } from '../services/utils';
import { toast } from 'react-toastify';

const ProductDetailPage = () => {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();

    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);

    useEffect(() => {
        fetchProduct();
        fetchReviews();
    }, [id]);

    const fetchProduct = async () => {
        try {
            setLoading(true);
            const response = await productService.getProductById(id);
            setProduct(response.data.product);
        } catch (err) {
            toast.error('Gagal memuat produk');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const response = await reviewService.getProductReviews(id);
            setReviews(response.data.reviews || []);
        } catch (err) {
            console.error('Failed to fetch reviews:', err);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            toast.info('Silakan login terlebih dahulu');
            return;
        }
        addToCart(product, quantity);
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            toast.info('Silakan login terlebih dahulu');
            return;
        }

        setSubmittingReview(true);
        try {
            await reviewService.createReview({
                product_id: id,
                rating: reviewData.rating,
                comment: reviewData.comment
            });
            toast.success('Review berhasil dikirim! Menunggu persetujuan admin.');
            setShowReviewForm(false);
            setReviewData({ rating: 5, comment: '' });
            fetchReviews();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal mengirim review');
        } finally {
            setSubmittingReview(false);
        }
    };

    const getAverageRating = () => {
        if (reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
        return (sum / reviews.length).toFixed(1);
    };

    const renderStars = (rating, interactive = false) => {
        return Array.from({ length: 5 }, (_, index) => (
            <span
                key={index}
                className={`star ${index < rating ? 'filled' : ''}`}
                style={interactive ? { cursor: 'pointer', fontSize: '1.5rem' } : {}}
                onClick={interactive ? () => setReviewData({ ...reviewData, rating: index + 1 }) : undefined}
            >
                ★
            </span>
        ));
    };

    if (loading) {
        return <LoadingSpinner text="Memuat produk..." />;
    }

    if (!product) {
        return (
            <div className="page">
                <div className="container text-center">
                    <h2>Produk tidak ditemukan</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <div className="product-detail">
                    {/* Product Image */}
                    <div>
                        <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            className="product-image-main"
                        />
                    </div>

                    {/* Product Info */}
                    <div className="product-info">
                        <span className={`badge ${product.category === 'app' ? 'badge-primary' : 'badge-info'} product-category`}>
                            {product.category === 'app' ? 'Aplikasi' : 'Top-up Game'}
                        </span>

                        <h1 className="product-title">{product.name}</h1>

                        {reviews.length > 0 && (
                            <div className="flex items-center gap-sm mb-md">
                                <div className="stars">{renderStars(Math.round(getAverageRating()))}</div>
                                <span className="text-muted">({getAverageRating()}) • {reviews.length} review</span>
                            </div>
                        )}

                        <div className="product-price-large">{formatPrice(product.price)}</div>

                        <p className="product-description">{product.description}</p>

                        <div className="product-stock">
                            {product.stock > 10 ? (
                                <span className="stock-available">✓ Stok tersedia ({product.stock})</span>
                            ) : product.stock > 0 ? (
                                <span className="stock-low">⚠ Stok terbatas ({product.stock})</span>
                            ) : (
                                <span className="stock-out">✕ Stok habis</span>
                            )}
                        </div>

                        {/* Quantity & Add to Cart */}
                        {product.stock > 0 && (
                            <div className="flex items-center gap-lg mb-xl">
                                <div className="quantity-control">
                                    <button
                                        className="quantity-btn"
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    >
                                        −
                                    </button>
                                    <span className="quantity-value">{quantity}</span>
                                    <button
                                        className="quantity-btn"
                                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                    >
                                        +
                                    </button>
                                </div>
                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={handleAddToCart}
                                >
                                    🛒 Tambah ke Keranjang
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Reviews Section */}
                <section className="reviews-section">
                    <div className="reviews-header">
                        <h2>Review Produk ({reviews.length})</h2>
                        {isAuthenticated && (
                            <button
                                className="btn btn-outline"
                                onClick={() => setShowReviewForm(!showReviewForm)}
                            >
                                {showReviewForm ? 'Batal' : 'Tulis Review'}
                            </button>
                        )}
                    </div>

                    {/* Review Form */}
                    {showReviewForm && (
                        <div className="card mb-lg p-lg">
                            <form onSubmit={handleSubmitReview}>
                                <div className="form-group">
                                    <label className="form-label">Rating</label>
                                    <div className="stars">
                                        {renderStars(reviewData.rating, true)}
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Komentar</label>
                                    <textarea
                                        className="form-input form-textarea"
                                        placeholder="Tulis pengalaman Anda dengan produk ini..."
                                        value={reviewData.comment}
                                        onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submittingReview}
                                >
                                    {submittingReview ? 'Mengirim...' : 'Kirim Review'}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Reviews List */}
                    {reviews.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">⭐</div>
                            <h3 className="empty-state-title">Belum ada review</h3>
                            <p className="empty-state-text">Jadilah yang pertama memberikan review!</p>
                        </div>
                    ) : (
                        reviews.map(review => (
                            <ReviewCard key={review.id} review={review} />
                        ))
                    )}
                </section>
            </div>
        </div>
    );
};

export default ProductDetailPage;
