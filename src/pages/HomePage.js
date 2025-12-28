import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import productService from '../services/productService';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchProducts();
    }, [activeCategory]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            let response;
            if (activeCategory === 'all') {
                response = await productService.getAllProducts({ search: searchQuery });
            } else {
                response = await productService.getProductsByCategory(activeCategory, { search: searchQuery });
            }
            setProducts(response.data.products || []);
        } catch (err) {
            console.error('Failed to fetch products:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchProducts();
    };

    return (
        <div>
            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-content">
                    <h1 className="hero-title">GameStore</h1>
                    <p className="hero-subtitle">
                        Toko online terpercaya untuk aplikasi premium dan top-up game.
                        Proses cepat, harga terjangkau, dan layanan 24/7.
                    </p>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} style={{ maxWidth: '500px', margin: '0 auto' }}>
                        <div className="flex gap-sm">
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Cari produk..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button type="submit" className="btn btn-primary">
                                Cari
                            </button>
                        </div>
                    </form>
                </div>
            </section>

            {/* Products Section */}
            <section className="page">
                <div className="container">
                    {/* Category Tabs */}
                    <div className="category-tabs">
                        <button
                            className={`category-tab ${activeCategory === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveCategory('all')}
                        >
                            Semua
                        </button>
                        <button
                            className={`category-tab ${activeCategory === 'app' ? 'active' : ''}`}
                            onClick={() => setActiveCategory('app')}
                        >
                            Aplikasi
                        </button>
                        <button
                            className={`category-tab ${activeCategory === 'topup' ? 'active' : ''}`}
                            onClick={() => setActiveCategory('topup')}
                        >
                            Top-up Game
                        </button>
                    </div>

                    {loading ? (
                        <LoadingSpinner text="Memuat produk..." />
                    ) : products.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📦</div>
                            <h3 className="empty-state-title">Tidak ada produk</h3>
                            <p className="empty-state-text">
                                Belum ada produk yang tersedia untuk kategori ini.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-4">
                            {products.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section className="py-3xl" style={{ background: 'var(--color-bg-secondary)' }}>
                <div className="container">
                    <h2 className="text-center mb-xl">Kenapa Pilih GameStore?</h2>
                    <div className="grid grid-3">
                        <div className="card text-center p-xl">
                            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>⚡</div>
                            <h4>Proses Cepat</h4>
                            <p className="text-muted mt-sm">
                                Pesanan diproses dalam hitungan menit setelah pembayaran dikonfirmasi
                            </p>
                        </div>
                        <div className="card text-center p-xl">
                            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>💰</div>
                            <h4>Harga Terjangkau</h4>
                            <p className="text-muted mt-sm">
                                Harga kompetitif dengan promo menarik setiap minggu
                            </p>
                        </div>
                        <div className="card text-center p-xl">
                            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🛡️</div>
                            <h4>Terpercaya</h4>
                            <p className="text-muted mt-sm">
                                Ribuan pelanggan puas dengan layanan kami
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
