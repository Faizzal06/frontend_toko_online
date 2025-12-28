import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import PaymentProofModal from '../components/PaymentProofModal';
import orderService from '../services/orderService';
import { getImageUrl, getBackendUrl } from '../services/utils';
import { toast } from 'react-toastify';

const OrderDetailPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchOrder();
    }, [id]);

    const fetchOrder = async () => {
        try {
            setLoading(true);
            const response = await orderService.getOrderById(id);
            setOrder(response.data.order);
        } catch (err) {
            console.error('Failed to fetch order:', err);
            toast.error('Gagal memuat detail pesanan');
        } finally {
            setLoading(false);
        }
    };

    const handleUploadPayment = async ({ file, paymentMethod }) => {
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('payment_proof', file);
            formData.append('payment_method', paymentMethod);

            await orderService.uploadPaymentProof(id, formData);
            toast.success('Bukti pembayaran berhasil diupload!');
            setShowPaymentModal(false);
            fetchOrder();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal mengupload bukti pembayaran');
        } finally {
            setUploading(false);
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
        return <LoadingSpinner text="Memuat detail pesanan..." />;
    }

    if (!order) {
        return (
            <div className="page">
                <div className="container text-center">
                    <h2>Pesanan tidak ditemukan</h2>
                    <Link to="/orders" className="btn btn-primary mt-lg">Kembali ke Riwayat</Link>
                </div>
            </div>
        );
    }

    const statusBadge = getStatusBadge(order.status);

    return (
        <div className="page">
            <div className="container">
                <Link to="/orders" className="btn btn-secondary mb-lg">← Kembali</Link>

                <div className="card p-xl mb-lg">
                    <div className="flex justify-between items-start flex-wrap gap-lg">
                        <div>
                            <h1 className="page-title">{order.order_code}</h1>
                            <p className="text-muted">{formatDate(order.created_at)}</p>
                        </div>
                        <span className={`badge ${statusBadge.class}`} style={{ fontSize: '1rem', padding: 'var(--space-sm) var(--space-lg)' }}>
                            {statusBadge.text}
                        </span>
                    </div>
                </div>

                <div className="grid grid-2 gap-lg">
                    {/* Order Items */}
                    <div className="card p-lg">
                        <h3 className="mb-lg">Produk Dipesan</h3>
                        {order.OrderItems?.map(item => (
                            <div key={item.id} className="flex gap-md py-md" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                <img
                                    src={getImageUrl(item.Product?.image)}
                                    alt={item.Product?.name}
                                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                                />
                                <div className="flex-1">
                                    <p className="font-medium">{item.Product?.name}</p>
                                    <p className="text-sm text-muted">{formatPrice(item.price)} x {item.quantity}</p>
                                </div>
                                <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                            </div>
                        ))}

                        <div className="flex justify-between mt-lg pt-md" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            <span className="font-semibold">Total</span>
                            <span className="text-xl font-bold text-primary">{formatPrice(order.total)}</span>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div>
                        <div className="card p-lg mb-lg">
                            <h3 className="mb-lg">Informasi Pembayaran</h3>
                            <div className="mb-md">
                                <p className="text-sm text-muted">Metode Pembayaran</p>
                                <p className="font-medium">{order.payment_method || 'Belum dipilih'}</p>
                            </div>

                            {order.payment_proof ? (
                                <div className="mb-md">
                                    <p className="text-sm text-muted mb-sm">Bukti Pembayaran</p>
                                    <img
                                        src={`${getBackendUrl()}/uploads/${order.payment_proof}`}
                                        alt="Bukti Pembayaran"
                                        style={{ maxWidth: '200px', borderRadius: 'var(--radius-md)' }}
                                    />
                                </div>
                            ) : order.status === 'pending' && (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowPaymentModal(true)}
                                >
                                    Upload Bukti Pembayaran
                                </button>
                            )}
                        </div>

                        {order.admin_notes && (
                            <div className="card p-lg" style={{ background: 'rgba(34, 197, 94, 0.1)', borderColor: 'var(--color-success)' }}>
                                <h4 className="mb-md text-success">📝 Catatan dari Admin</h4>
                                <p style={{ whiteSpace: 'pre-wrap' }}>{order.admin_notes}</p>
                            </div>
                        )}
                    </div>
                </div>

                <PaymentProofModal
                    isOpen={showPaymentModal}
                    onClose={() => setShowPaymentModal(false)}
                    onSubmit={handleUploadPayment}
                    loading={uploading}
                />
            </div>
        </div>
    );
};

export default OrderDetailPage;
