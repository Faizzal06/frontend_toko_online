import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { getImageUrl } from '../services/utils';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();

    const handleAddToCart = (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            toast.info('Silakan login terlebih dahulu');
            return;
        }
        addToCart(product, 1);
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const getStockStatus = () => {
        if (product.stock === 0) return { text: 'Habis', class: 'badge-error' };
        if (product.stock < 10) return { text: 'Stok Terbatas', class: 'badge-warning' };
        return { text: 'Tersedia', class: 'badge-success' };
    };

    const stockStatus = getStockStatus();

    return (
        <Link to={`/product/${product.id}`} className="card">
            <div style={{ position: 'relative' }}>
                <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className="card-image"
                />
                <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                    <span className={`badge ${product.category === 'app' ? 'badge-primary' : 'badge-info'}`}>
                        {product.category === 'app' ? 'Aplikasi' : 'Top-up'}
                    </span>
                </div>
            </div>
            <div className="card-body">
                <h3 className="card-title">{product.name}</h3>
                <p className="card-text" style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                }}>
                    {product.description}
                </p>
                <div className="card-price">{formatPrice(product.price)}</div>
                <div className="flex justify-between items-center">
                    <span className={`badge ${stockStatus.class}`}>
                        {stockStatus.text}
                    </span>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={handleAddToCart}
                        disabled={product.stock === 0}
                    >
                        + Keranjang
                    </button>
                </div>
            </div>
        </Link>
    );
};

export default ProductCard;
