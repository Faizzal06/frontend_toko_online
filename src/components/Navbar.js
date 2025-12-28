import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const { getCartCount } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [showMenu, setShowMenu] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setShowDropdown(false);
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar">
            <div className="container navbar-container">
                <Link to="/" className="navbar-logo">
                    GameStore
                </Link>

                <button
                    className="mobile-menu-btn"
                    onClick={() => setShowMenu(!showMenu)}
                >
                    ☰
                </button>

                <div className={`navbar-menu ${showMenu ? 'open' : ''}`}>
                    <Link
                        to="/"
                        className={`navbar-link ${isActive('/') ? 'active' : ''}`}
                        onClick={() => setShowMenu(false)}
                    >
                        Beranda
                    </Link>
                    <Link
                        to="/category/app"
                        className={`navbar-link ${isActive('/category/app') ? 'active' : ''}`}
                        onClick={() => setShowMenu(false)}
                    >
                        Aplikasi
                    </Link>
                    <Link
                        to="/category/topup"
                        className={`navbar-link ${isActive('/category/topup') ? 'active' : ''}`}
                        onClick={() => setShowMenu(false)}
                    >
                        Top-up Game
                    </Link>
                </div>

                <div className="navbar-actions">
                    {isAuthenticated && (
                        <Link to="/cart" className="cart-icon">
                            🛒
                            {getCartCount() > 0 && (
                                <span className="cart-badge">{getCartCount()}</span>
                            )}
                        </Link>
                    )}

                    {isAuthenticated ? (
                        <div className="user-menu">
                            <div
                                className="user-menu-trigger"
                                onClick={() => setShowDropdown(!showDropdown)}
                            >
                                <div className="user-avatar">
                                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <span className="text-sm font-medium" style={{ display: 'none' }}>
                                    {user?.name}
                                </span>
                            </div>

                            {showDropdown && (
                                <div className="user-dropdown">
                                    <div className="dropdown-item" style={{ pointerEvents: 'none' }}>
                                        <span className="text-sm text-muted">Halo, {user?.name}</span>
                                    </div>
                                    <div className="dropdown-divider" />

                                    {isAdmin() && (
                                        <>
                                            <Link
                                                to="/admin"
                                                className="dropdown-item"
                                                onClick={() => setShowDropdown(false)}
                                            >
                                                ⚙️ Admin Panel
                                            </Link>
                                            <div className="dropdown-divider" />
                                        </>
                                    )}

                                    <Link
                                        to="/dashboard"
                                        className="dropdown-item"
                                        onClick={() => setShowDropdown(false)}
                                    >
                                        👤 Dashboard
                                    </Link>
                                    <Link
                                        to="/orders"
                                        className="dropdown-item"
                                        onClick={() => setShowDropdown(false)}
                                    >
                                        📦 Pesanan Saya
                                    </Link>
                                    <div className="dropdown-divider" />
                                    <div
                                        className="dropdown-item"
                                        onClick={handleLogout}
                                    >
                                        🚪 Keluar
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">
                                Masuk
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Daftar
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
