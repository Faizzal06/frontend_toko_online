import React, { useState, useEffect, useRef } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import productService from '../../services/productService';
import { toast } from 'react-toastify';
import { getImageUrl, getBackendUrl } from '../../services/utils';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'app',
        stock: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await productService.getAllProducts();
            setProducts(response.data.products || []);
        } catch (err) {
            console.error('Failed to fetch products:', err);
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

    const handleOpenModal = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                description: product.description || '',
                price: product.price,
                category: product.category,
                stock: product.stock
            });
            setImagePreview(product.image ? `${getBackendUrl()}/uploads/${product.image}` : null);
        } else {
            setEditingProduct(null);
            setFormData({
                name: '',
                description: '',
                price: '',
                category: 'app',
                stock: ''
            });
            setImagePreview(null);
        }
        setImageFile(null);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingProduct(null);
        setImageFile(null);
        setImagePreview(null);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('name', formData.name);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('price', formData.price);
            formDataToSend.append('category', formData.category);
            formDataToSend.append('stock', formData.stock);
            if (imageFile) {
                formDataToSend.append('image', imageFile);
            }

            if (editingProduct) {
                await productService.updateProduct(editingProduct.id, formDataToSend);
                toast.success('Produk berhasil diupdate!');
            } else {
                await productService.createProduct(formDataToSend);
                toast.success('Produk berhasil ditambahkan!');
            }

            handleCloseModal();
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyimpan produk');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Yakin ingin menghapus produk ini?')) return;

        try {
            await productService.deleteProduct(id);
            toast.success('Produk berhasil dihapus!');
            fetchProducts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menghapus produk');
        }
    };

    if (loading) {
        return <LoadingSpinner text="Memuat produk..." />;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-xl">
                <div>
                    <h1 className="page-title">Kelola Produk</h1>
                    <p className="page-subtitle">{products.length} produk tersedia</p>
                </div>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                    + Tambah Produk
                </button>
            </div>

            <div className="table-container card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Gambar</th>
                            <th>Nama</th>
                            <th>Kategori</th>
                            <th>Harga</th>
                            <th>Stok</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product.id}>
                                <td>
                                    <img
                                        src={getImageUrl(product.image)}
                                        alt={product.name}
                                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                                    />
                                </td>
                                <td className="font-medium">{product.name}</td>
                                <td>
                                    <span className={`badge ${product.category === 'app' ? 'badge-primary' : 'badge-info'}`}>
                                        {product.category === 'app' ? 'Aplikasi' : 'Top-up'}
                                    </span>
                                </td>
                                <td>{formatPrice(product.price)}</td>
                                <td>
                                    <span className={product.stock > 0 ? 'text-success' : 'text-error'}>
                                        {product.stock}
                                    </span>
                                </td>
                                <td>
                                    <div className="flex gap-sm">
                                        <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => handleOpenModal(product)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(product.id)}
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
                            </h3>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Nama Produk</label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Deskripsi</label>
                                    <textarea
                                        name="description"
                                        className="form-input form-textarea"
                                        value={formData.description}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="grid grid-2 gap-md">
                                    <div className="form-group">
                                        <label className="form-label">Harga (Rp)</label>
                                        <input
                                            type="number"
                                            name="price"
                                            className="form-input"
                                            value={formData.price}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Stok</label>
                                        <input
                                            type="number"
                                            name="stock"
                                            className="form-input"
                                            value={formData.stock}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Kategori</label>
                                    <select
                                        name="category"
                                        className="form-select"
                                        value={formData.category}
                                        onChange={handleChange}
                                    >
                                        <option value="app">Aplikasi</option>
                                        <option value="topup">Top-up Game</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Gambar Produk</label>
                                    <div
                                        className="file-upload"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                        {imagePreview ? (
                                            <div className="file-preview">
                                                <img src={imagePreview} alt="Preview" />
                                            </div>
                                        ) : (
                                            <>
                                                <div className="file-upload-icon">🖼️</div>
                                                <p className="file-upload-text">Klik untuk upload gambar</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                                    Batal
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProducts;
