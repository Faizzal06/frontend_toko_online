import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import orderService from '../../services/orderService';
import { toast } from 'react-toastify';
import { getBackendUrl } from '../../services/utils';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [adminNotes, setAdminNotes] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [updating, setUpdating] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await orderService.getAllOrders();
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
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { class: 'badge-warning', text: 'Pending' },
            paid: { class: 'badge-info', text: 'Paid' },
            processing: { class: 'badge-primary', text: 'Processing' },
            completed: { class: 'badge-success', text: 'Completed' },
            cancelled: { class: 'badge-error', text: 'Cancelled' }
        };
        return badges[status] || { class: 'badge-secondary', text: status };
    };

    const handleOpenModal = (order) => {
        setSelectedOrder(order);
        setNewStatus(order.status);
        setAdminNotes(order.admin_notes || '');
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
        setNewStatus('');
        setAdminNotes('');
    };

    const handleUpdateStatus = async () => {
        setUpdating(true);
        try {
            await orderService.updateOrderStatus(selectedOrder.id, newStatus, adminNotes);
            toast.success('Status pesanan berhasil diupdate!');
            handleCloseModal();
            fetchOrders();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal mengupdate status');
        } finally {
            setUpdating(false);
        }
    };

    const filteredOrders = filterStatus === 'all'
        ? orders
        : orders.filter(order => order.status === filterStatus);

    if (loading) {
        return <LoadingSpinner text="Memuat pesanan..." />;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-xl">
                <div>
                    <h1 className="page-title">Kelola Pesanan</h1>
                    <p className="page-subtitle">{orders.length} total pesanan</p>
                </div>
                <select
                    className="form-select"
                    style={{ width: '200px' }}
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="all">Semua Status</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            <div className="table-container card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Kode Order</th>
                            <th>Pelanggan</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Bukti Bayar</th>
                            <th>Tanggal</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map(order => {
                            const statusBadge = getStatusBadge(order.status);
                            return (
                                <tr key={order.id}>
                                    <td className="font-medium">{order.order_code}</td>
                                    <td>
                                        <div>
                                            <p className="font-medium">{order.User?.name}</p>
                                            <p className="text-sm text-muted">{order.User?.email}</p>
                                        </div>
                                    </td>
                                    <td className="font-semibold">{formatPrice(order.total)}</td>
                                    <td>
                                        <span className={`badge ${statusBadge.class}`}>
                                            {statusBadge.text}
                                        </span>
                                    </td>
                                    <td>
                                        {order.payment_proof ? (
                                            <a
                                                href={`${getBackendUrl()}/uploads/${order.payment_proof}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary"
                                            >
                                                Lihat →
                                            </a>
                                        ) : (
                                            <span className="text-muted">-</span>
                                        )}
                                    </td>
                                    <td className="text-sm">{formatDate(order.created_at)}</td>
                                    <td>
                                        <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => handleOpenModal(order)}
                                        >
                                            Detail
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && selectedOrder && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
                        <div className="modal-header">
                            <h3 className="modal-title">Detail Pesanan - {selectedOrder.order_code}</h3>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>
                        <div className="modal-body">
                            {/* Customer Info */}
                            <div className="mb-lg p-md" style={{ background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                                <p className="text-sm text-muted mb-sm">Pelanggan</p>
                                <p className="font-medium">{selectedOrder.User?.name}</p>
                                <p className="text-sm text-muted">{selectedOrder.User?.email} • {selectedOrder.User?.phone}</p>
                            </div>

                            {/* Order Items */}
                            <div className="mb-lg">
                                <p className="font-medium mb-md">Produk Dipesan</p>
                                {selectedOrder.OrderItems?.map(item => (
                                    <div key={item.id} className="flex justify-between py-sm" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                        <span>{item.Product?.name} x {item.quantity}</span>
                                        <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between mt-md font-bold">
                                    <span>Total</span>
                                    <span className="text-primary">{formatPrice(selectedOrder.total)}</span>
                                </div>
                            </div>

                            {/* Payment Proof */}
                            {selectedOrder.payment_proof && (
                                <div className="mb-lg">
                                    <p className="font-medium mb-md">Bukti Pembayaran ({selectedOrder.payment_method})</p>
                                    <img
                                        src={`${getBackendUrl()}/uploads/${selectedOrder.payment_proof}`}
                                        alt="Bukti Pembayaran"
                                        style={{ maxWidth: '300px', borderRadius: 'var(--radius-md)' }}
                                    />
                                </div>
                            )}

                            {/* Status Update */}
                            <div className="form-group">
                                <label className="form-label">Update Status</label>
                                <select
                                    className="form-select"
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid (Pembayaran Dikonfirmasi)</option>
                                    <option value="processing">Processing (Sedang Diproses)</option>
                                    <option value="completed">Completed (Selesai)</option>
                                    <option value="cancelled">Cancelled (Dibatalkan)</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Catatan Admin (Kode produk, link download, dll)</label>
                                <textarea
                                    className="form-input form-textarea"
                                    placeholder="Masukkan kode produk, link download, atau catatan lainnya..."
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={handleCloseModal}>
                                Batal
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleUpdateStatus}
                                disabled={updating}
                            >
                                {updating ? 'Menyimpan...' : 'Update Status'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;
