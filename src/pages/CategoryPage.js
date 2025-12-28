import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import productService from '../services/productService';

const CategoryPage = () => {
    const { category } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const categoryNames = {
        app: 'Aplikasi',
        topup: 'Top-up Game'
    };

    useEffect(() => {
        fetchProducts();
    }, [category]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await productService.getProductsByCategory(category, { search: searchQuery });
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
        <div className="page">
            <div className="container">
                <div className="page-header">
                    <h1 className="page-title">{categoryNames[category] || category}</h1>
                    <p className="page-subtitle">
                        {category === 'app'
                            ? 'Berbagai aplikasi premium untuk kebutuhan Anda'
                            : 'Top-up game favorit dengan harga terjangkau'
                        }
                    </p>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="mb-xl" style={{ maxWidth: '400px' }}>
                    <div className="flex gap-sm">
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Cari produk..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary">Cari</button>
                    </div>
                </form>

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
        </div>
    );
};

export default CategoryPage;
