import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import orderService from '../services/orderService';
import { toast } from 'react-toastify';
import { getImageUrl } from '../services/utils';

const CheckoutPage = () => {
    const { cartItems, getCartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('');
    const [orderSuccess, setOrderSuccess] = useState(false);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const paymentMethods = [
        { id: 'BCA', name: 'Transfer BCA', account: '1234567890 a.n GameStore' },
        { id: 'BNI', name: 'Transfer BNI', account: '0987654321 a.n GameStore' },
        { id: 'Mandiri', name: 'Transfer Mandiri', account: '1122334455 a.n GameStore' },
        { id: 'Dana', name: 'DANA', account: '081234567890' },
        { id: 'GoPay', name: 'GoPay', account: '081234567890' },
    ];

    const handleCheckout = async () => {
        if (!paymentMethod) {
            toast.error('Silakan pilih metode pembayaran');
            return;
        }

        if (cartItems.length === 0) {
            toast.error('Keranjang kosong');
            return;
        }

        setLoading(true);
        try {
            const response = await orderService.createOrder({
                payment_method: paymentMethod,
                items: cartItems.map(item => ({
                    product_id: item.product_id || item.Product?.id,
                    quantity: item.quantity
                }))
            });

            setOrderSuccess(true);
            await clearCart(true); // skipApi=true because backend already cleared cart
            toast.success('Pesanan berhasil dibuat! Silakan upload bukti pembayaran.');
            navigate(`/orders/${response.data.order.id}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal membuat pesanan');
        } finally {
            setLoading(false);
        }
    };

    if (cartItems.length === 0 && !orderSuccess) {
        navigate('/cart');
        return null;
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Checkout</h1>
                    <p className="page-subtitle">Selesaikan pembayaran Anda</p>
                </div>

                <div className="cart-container">
                    {/* Order Items */}
                    <div>
                        <div className="card p-lg mb-lg">
                            <h3 className="mb-lg">Ringkasan Pesanan</h3>
                            {cartItems.map(item => (
                                <div key={item.id} className="flex justify-between items-center py-md" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <div className="flex items-center gap-md">
                                        <img
                                            src={getImageUrl(item.Product?.image)}
                                            alt={item.Product?.name}
                                            style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                                        />
                                        <div>
                                            <p className="font-medium">{item.Product?.name}</p>
                                            <p className="text-sm text-muted">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <p className="font-semibold">{formatPrice(item.Product?.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>

                        {/* Payment Methods */}
                        <div className="card p-lg">
                            <h3 className="mb-lg">Metode Pembayaran</h3>
                            <div className="flex flex-col gap-md">
                                {paymentMethods.map(method => (
                                    <label
                                        key={method.id}
                                        className={`card p-md flex items-center gap-md cursor-pointer ${paymentMethod === method.id ? 'border-primary' : ''}`}
                                        style={{
                                            cursor: 'pointer',
                                            borderColor: paymentMethod === method.id ? 'var(--color-primary)' : undefined
                                        }}
                                    >
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value={method.id}
                                            checked={paymentMethod === method.id}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            style={{ width: '20px', height: '20px' }}
                                        />
                                        <div>
                                            <p className="font-medium">{method.name}</p>
                                            <p className="text-sm text-muted">{method.account}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Payment Summary */}
                    <div className="cart-summary">
                        <h3 className="summary-title">Detail Pembayaran</h3>

                        <div className="summary-row">
                            <span className="text-muted">Subtotal</span>
                            <span>{formatPrice(getCartTotal())}</span>
                        </div>

                        <div className="summary-row">
                            <span className="text-muted">Biaya Admin</span>
                            <span className="text-success">Gratis</span>
                        </div>

                        <div className="summary-row summary-total">
                            <span>Total Bayar</span>
                            <span className="text-primary">{formatPrice(getCartTotal())}</span>
                        </div>

                        <div className="mt-lg p-md" style={{ background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)' }}>
                            <p className="text-sm">
                                ℹ️ Setelah checkout, Anda akan diarahkan untuk mengupload bukti pembayaran.
                                Pesanan akan diproses setelah admin memverifikasi pembayaran.
                            </p>
                        </div>

                        <button
                            className="btn btn-primary btn-lg mt-lg"
                            style={{ width: '100%' }}
                            onClick={handleCheckout}
                            disabled={loading || !paymentMethod}
                        >
                            {loading ? 'Memproses...' : `Bayar ${formatPrice(getCartTotal())}`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
