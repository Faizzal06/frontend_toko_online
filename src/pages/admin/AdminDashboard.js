import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../components/LoadingSpinner';
import adminService from '../../services/adminService';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const response = await adminService.getStats();
            setStats(response.data.stats);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price || 0);
    };

    if (loading) {
        return <LoadingSpinner text="Memuat statistik..." />;
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle">Selamat datang di Admin Panel GameStore</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card clickable" onClick={() => navigate('/admin/products')}>
                    <div className="stat-icon primary">📦</div>
                    <div className="stat-value">{stats?.totalProducts || 0}</div>
                    <div className="stat-label">Total Produk</div>
                </div>

                <div className="stat-card clickable" onClick={() => navigate('/admin/orders')}>
                    <div className="stat-icon success">🛍️</div>
                    <div className="stat-value">{stats?.totalOrders || 0}</div>
                    <div className="stat-label">Total Pesanan</div>
                </div>

                <div className="stat-card clickable" onClick={() => navigate('/admin/orders?status=pending')}>
                    <div className="stat-icon warning">⏳</div>
                    <div className="stat-value">{stats?.pendingOrders || 0}</div>
                    <div className="stat-label">Pesanan Pending</div>
                </div>

                <div className="stat-card clickable" onClick={() => navigate('/admin/users')}>
                    <div className="stat-icon info">👥</div>
                    <div className="stat-value">{stats?.totalUsers || 0}</div>
                    <div className="stat-label">Total Pengguna</div>
                </div>
            </div>

            <div className="grid grid-2 gap-lg mt-xl">
                <div className="card p-lg clickable" onClick={() => navigate('/admin/orders?status=completed')}>
                    <h3 className="mb-lg">💰 Revenue</h3>
                    <p className="text-2xl font-bold text-primary">{formatPrice(stats?.totalRevenue)}</p>
                    <p className="text-muted mt-sm">Total pendapatan dari pesanan selesai</p>
                </div>

                <div className="card p-lg clickable" onClick={() => navigate('/admin/reviews')}>
                    <h3 className="mb-lg">⭐ Review Pending</h3>
                    <p className="text-2xl font-bold text-warning">{stats?.pendingReviews || 0}</p>
                    <p className="text-muted mt-sm">Review menunggu persetujuan</p>
                </div>
            </div>

            <div className="card p-lg mt-xl">
                <h3 className="mb-lg">📊 Ringkasan Status Pesanan</h3>
                <div className="grid grid-4 gap-md">
                    <div className="text-center p-md" style={{ background: 'rgba(245, 158, 11, 0.1)', borderRadius: 'var(--radius-md)' }}>
                        <p className="text-xl font-bold text-warning">{stats?.ordersByStatus?.pending || 0}</p>
                        <p className="text-sm text-muted">Pending</p>
                    </div>
                    <div className="text-center p-md" style={{ background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-md)' }}>
                        <p className="text-xl font-bold text-info">{stats?.ordersByStatus?.paid || 0}</p>
                        <p className="text-sm text-muted">Paid</p>
                    </div>
                    <div className="text-center p-md" style={{ background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)' }}>
                        <p className="text-xl font-bold text-primary">{stats?.ordersByStatus?.processing || 0}</p>
                        <p className="text-sm text-muted">Processing</p>
                    </div>
                    <div className="text-center p-md" style={{ background: 'rgba(34, 197, 94, 0.1)', borderRadius: 'var(--radius-md)' }}>
                        <p className="text-xl font-bold text-success">{stats?.ordersByStatus?.completed || 0}</p>
                        <p className="text-sm text-muted">Completed</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
