import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const AdminLayout = () => {
    const menuItems = [
        { path: '/admin', label: 'Dashboard', icon: '📊', end: true },
        { path: '/admin/products', label: 'Produk', icon: '📦' },
        { path: '/admin/orders', label: 'Pesanan', icon: '🛍️' },
        { path: '/admin/reviews', label: 'Review', icon: '⭐' },
        { path: '/admin/users', label: 'Pengguna', icon: '👥' },
    ];

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <h3 className="mb-lg text-primary">Admin Panel</h3>
                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
            </aside>
            <main className="admin-content">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
