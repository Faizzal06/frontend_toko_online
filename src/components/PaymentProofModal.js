import React, { useState, useRef } from 'react';

const PaymentProofModal = ({ isOpen, onClose, onSubmit, loading }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('');
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.size > 5 * 1024 * 1024) {
                alert('Ukuran file maksimal 5MB');
                return;
            }
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!file || !paymentMethod) {
            alert('Silakan pilih metode pembayaran dan upload bukti transfer');
            return;
        }
        onSubmit({ file, paymentMethod });
    };

    const handleClose = () => {
        setFile(null);
        setPreview(null);
        setPaymentMethod('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">Upload Bukti Pembayaran</h3>
                    <button className="modal-close" onClick={handleClose}>×</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Metode Pembayaran</label>
                            <select
                                className="form-select"
                                value={paymentMethod}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                                required
                            >
                                <option value="">Pilih metode pembayaran</option>
                                <option value="BCA">Transfer BCA - 1234567890</option>
                                <option value="BNI">Transfer BNI - 0987654321</option>
                                <option value="Mandiri">Transfer Mandiri - 1122334455</option>
                                <option value="Dana">DANA - 081234567890</option>
                                <option value="GoPay">GoPay - 081234567890</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Bukti Transfer</label>
                            <div
                                className="file-upload"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                {preview ? (
                                    <div className="file-preview">
                                        <img src={preview} alt="Preview" />
                                        <p className="text-sm text-muted mt-sm">{file?.name}</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="file-upload-icon">📷</div>
                                        <p className="file-upload-text">
                                            Klik untuk upload gambar bukti transfer<br />
                                            <span className="text-muted">Maksimal 5MB (JPG, PNG)</span>
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleClose}
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading || !file || !paymentMethod}
                        >
                            {loading ? 'Mengupload...' : 'Kirim Bukti'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentProofModal;
