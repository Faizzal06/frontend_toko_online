import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import orderService from '../services/orderService';

const OrderHistoryPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await orderService.getMyOrders();
            setOrders(response.data.orders || []);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { class: 'badge-warning', text: 'Menunggu Pembayaran' },
            paid: { class: 'badge-info', text: 'Pembayaran Dikonfirmasi' },
            processing: { class: 'badge-primary', text: 'Diproses' },
            completed: { class: 'badge-success', text: 'Selesai' },
            cancelled: { class: 'badge-error', text: 'Dibatalkan' }
        };
        return badges[status] || { class: 'badge-secondary', text: status };
    };

    if (loading) {
        return <LoadingSpinner text="Memuat pesanan..." />;
    }

    return (
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">Riwayat Pesanan</h1>
                    <p className="page-subtitle">Lihat status dan detail semua pesanan Anda</p>
                </div>

                {orders.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📦</div>
                        <h3 className="empty-state-title">Belum ada pesanan</h3>
                        <p className="empty-state-text">
                            Anda belum pernah melakukan pesanan.
                        </p>
                        <Link to="/" className="btn btn-primary">
                            Mulai Belanja
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col gap-lg">
                        {orders.map(order => {
                            const statusBadge = getStatusBadge(order.status);
                            return (
                                <Link
                                    key={order.id}
                                    to={`/orders/${order.id}`}
                                    className="card p-lg"
                                    style={{ textDecoration: 'none' }}
                                >
                                    <div className="flex justify-between items-start flex-wrap gap-md">
                                        <div>
                                            <div className="flex items-center gap-md mb-sm">
                                                <h4 className="font-semibold">{order.order_code}</h4>
                                                <span className={`badge ${statusBadge.class}`}>
                                                    {statusBadge.text}
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted">{formatDate(order.created_at)}</p>
                                            <p className="text-sm text-muted mt-sm">
                                                {order.OrderItems?.length || 0} produk • {order.payment_method || 'Belum dipilih'}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-primary">{formatPrice(order.total)}</p>
                                            <span className="btn btn-outline btn-sm mt-sm">Lihat Detail →</span>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistoryPage;
