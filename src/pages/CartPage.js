import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';
import LoadingSpinner from '../components/LoadingSpinner';

const CartPage = () => {
    const { cartItems, loading, getCartTotal, clearCart } = useCart();

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    if (loading) {
        return <LoadingSpinner text="Memuat keranjang..." />;
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Keranjang Belanja</h1>
                    <p className="page-subtitle">{cartItems.length} produk di keranjang</p>
                </div>

                {cartItems.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🛒</div>
                        <h3 className="empty-state-title">Keranjang kosong</h3>
                        <p className="empty-state-text">
                            Anda belum menambahkan produk ke keranjang.
                        </p>
                        <Link to="/" className="btn btn-primary">
                            Mulai Belanja
                        </Link>
                    </div>
                ) : (
                    <div className="cart-container">
                        {/* Cart Items */}
                        <div className="cart-items">
                            {cartItems.map(item => (
                                <CartItem key={item.id} item={item} />
                            ))}

                            <button
                                className="btn btn-secondary mt-md"
                                onClick={clearCart}
                            >
                                Kosongkan Keranjang
                            </button>
                        </div>

                        {/* Cart Summary */}
                        <div className="cart-summary">
                            <h3 className="summary-title">Ringkasan Belanja</h3>

                            <div className="summary-row">
                                <span className="text-muted">Subtotal ({cartItems.length} produk)</span>
                                <span>{formatPrice(getCartTotal())}</span>
                            </div>

                            <div className="summary-row">
                                <span className="text-muted">Biaya Admin</span>
                                <span className="text-success">Gratis</span>
                            </div>

                            <div className="summary-row summary-total">
                                <span>Total</span>
                                <span className="text-primary">{formatPrice(getCartTotal())}</span>
                            </div>

                            <Link
                                to="/checkout"
                                className="btn btn-primary btn-lg mt-lg"
                                style={{ width: '100%' }}
                            >
                                Lanjut ke Pembayaran
                            </Link>

                            <Link
                                to="/"
                                className="btn btn-secondary mt-md"
                                style={{ width: '100%' }}
                            >
                                Lanjut Belanja
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartPage;
