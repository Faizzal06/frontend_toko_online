import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const UserDashboard = () => {
    const { user } = useAuth();

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Selamat datang kembali, {user?.name}!</p>
                </div>

                <div className="grid grid-3">
                    <div className="card p-xl">
                        <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>👤</div>
                        <h4>Profil Saya</h4>
                        <div className="mt-md">
                            <p className="text-sm text-muted">Nama</p>
                            <p className="font-medium">{user?.name}</p>
                        </div>
                        <div className="mt-md">
                            <p className="text-sm text-muted">Email</p>
                            <p className="font-medium">{user?.email}</p>
                        </div>
                        <div className="mt-md">
                            <p className="text-sm text-muted">Telepon</p>
                            <p className="font-medium">{user?.phone || '-'}</p>
                        </div>
                    </div>

                    <Link to="/orders" className="card p-xl" style={{ textDecoration: 'none' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>📦</div>
                        <h4>Pesanan Saya</h4>
                        <p className="text-muted mt-sm">Lihat riwayat dan status pesanan Anda</p>
                        <span className="btn btn-outline mt-lg">Lihat Pesanan →</span>
                    </Link>

                    <Link to="/cart" className="card p-xl" style={{ textDecoration: 'none' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-md)' }}>🛒</div>
                        <h4>Keranjang</h4>
                        <p className="text-muted mt-sm">Kelola produk di keranjang belanja Anda</p>
                        <span className="btn btn-outline mt-lg">Lihat Keranjang →</span>
                    </Link>
                </div>

                {/* Quick Links */}
                <div className="mt-xl">
                    <h3 className="mb-lg">Jelajahi Produk</h3>
                    <div className="flex gap-md">
                        <Link to="/category/app" className="btn btn-secondary">
                            📱 Aplikasi
                        </Link>
                        <Link to="/category/topup" className="btn btn-secondary">
                            🎮 Top-up Game
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
