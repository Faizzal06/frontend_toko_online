import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import cartService from '../services/cartService';
import { toast } from 'react-toastify';

const CartContext = createContext(null);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const { user, isAuthenticated } = useAuth();

    // Load cart when user logs in
    useEffect(() => {
        if (isAuthenticated) {
            // Clear local cart when logged in - use only server cart
            localStorage.removeItem('cart');
            fetchCart();
        } else {
            // Load from localStorage for guests
            const localCart = localStorage.getItem('cart');
            if (localCart) {
                try {
                    setCartItems(JSON.parse(localCart));
                } catch (e) {
                    localStorage.removeItem('cart');
                    setCartItems([]);
                }
            } else {
                setCartItems([]);
            }
        }
    }, [isAuthenticated]);

    // Save to localStorage for guests
    useEffect(() => {
        if (!isAuthenticated) {
            localStorage.setItem('cart', JSON.stringify(cartItems));
        }
    }, [cartItems, isAuthenticated]);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const response = await cartService.getCart();
            setCartItems(response.data.cart || []);
        } catch (err) {
            console.error('Failed to fetch cart:', err);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (product, quantity = 1) => {
        try {
            if (isAuthenticated) {
                await cartService.addToCart(product.id, quantity);
                await fetchCart();
            } else {
                // Guest cart
                const existingItem = cartItems.find(item => item.product_id === product.id);
                if (existingItem) {
                    setCartItems(cartItems.map(item =>
                        item.product_id === product.id
                            ? { ...item, quantity: item.quantity + quantity }
                            : item
                    ));
                } else {
                    setCartItems([...cartItems, {
                        id: Date.now(),
                        product_id: product.id,
                        quantity,
                        Product: product
                    }]);
                }
            }
            toast.success('Produk ditambahkan ke keranjang!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menambahkan ke keranjang');
        }
    };

    const updateQuantity = async (cartItemId, quantity) => {
        try {
            if (quantity < 1) {
                await removeFromCart(cartItemId);
                return;
            }

            if (isAuthenticated) {
                await cartService.updateCart(cartItemId, quantity);
                await fetchCart();
            } else {
                setCartItems(cartItems.map(item =>
                    item.id === cartItemId
                        ? { ...item, quantity }
                        : item
                ));
            }
        } catch (err) {
            toast.error('Gagal mengupdate kuantitas');
        }
    };

    const removeFromCart = async (cartItemId) => {
        try {
            if (isAuthenticated) {
                await cartService.removeFromCart(cartItemId);
                await fetchCart();
            } else {
                setCartItems(cartItems.filter(item => item.id !== cartItemId));
            }
            toast.success('Produk dihapus dari keranjang');
        } catch (err) {
            toast.error('Gagal menghapus dari keranjang');
        }
    };

    const clearCart = async (skipApi = false) => {
        if (isAuthenticated && !skipApi) {
            // Clear each item only if not already cleared by backend
            for (const item of cartItems) {
                try {
                    await cartService.removeFromCart(item.id);
                } catch (err) {
                    // Ignore 404 errors - item may already be deleted
                    if (err.response?.status !== 404) {
                        console.error('Error removing cart item:', err);
                    }
                }
            }
        }
        setCartItems([]);
        localStorage.removeItem('cart');
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => {
            const price = parseFloat(item.Product?.price || 0);
            return total + (price * item.quantity);
        }, 0);
    };

    const getCartCount = () => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    };

    const value = {
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartCount,
        fetchCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export default CartContext;
