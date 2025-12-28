import React from 'react';
import { useCart } from '../context/CartContext';
import { getImageUrl } from '../services/utils';

const CartItem = ({ item }) => {
    const { updateQuantity, removeFromCart } = useCart();

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const product = item.Product;
    const subtotal = parseFloat(product?.price || 0) * item.quantity;

    return (
        <div className="cart-item">
            <img
                src={getImageUrl(product?.image)}
                alt={product?.name}
                className="cart-item-image"
            />
            <div className="cart-item-details">
                <h4 className="cart-item-name">{product?.name}</h4>
                <span className={`badge ${product?.category === 'app' ? 'badge-primary' : 'badge-info'}`}>
                    {product?.category === 'app' ? 'Aplikasi' : 'Top-up'}
                </span>
                <p className="cart-item-price mt-sm">{formatPrice(product?.price)}</p>

                <div className="quantity-control">
                    <button
                        className="quantity-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                        −
                    </button>
                    <span className="quantity-value">{item.quantity}</span>
                    <button
                        className="quantity-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= (product?.stock || 0)}
                    >
                        +
                    </button>
                </div>
            </div>
            <div className="flex flex-col items-end">
                <p className="font-semibold text-primary">{formatPrice(subtotal)}</p>
                <button
                    className="btn btn-danger btn-sm mt-md"
                    onClick={() => removeFromCart(item.id)}
                >
                    Hapus
                </button>
            </div>
        </div>
    );
};

export default CartItem;
