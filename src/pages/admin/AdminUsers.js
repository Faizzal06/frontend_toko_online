import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import adminService from '../../services/adminService';
import { toast } from 'react-toastify';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await adminService.getUsers();
            setUsers(response.data.users || []);
        } catch (err) {
            console.error('Failed to fetch users:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const handleToggleRole = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (!window.confirm(`Yakin ingin mengubah role menjadi ${newRole}?`)) return;

        try {
            await adminService.updateUserStatus(userId, newRole);
            toast.success('Role berhasil diupdate!');
            fetchUsers();
        } catch (err) {
            toast.error('Gagal mengupdate role');
        }
    };

    if (loading) {
        return <LoadingSpinner text="Memuat pengguna..." />;
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Kelola Pengguna</h1>
                <p className="page-subtitle">{users.length} pengguna terdaftar</p>
            </div>

            <div className="table-container card">
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nama</th>
                            <th>Email</th>
                            <th>Telepon</th>
                            <th>Role</th>
                            <th>Terdaftar</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>#{user.id}</td>
                                <td>
                                    <div className="flex items-center gap-sm">
                                        <div className="user-avatar" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>
                                            {user.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-medium">{user.name}</span>
                                    </div>
                                </td>
                                <td>{user.email}</td>
                                <td>{user.phone || '-'}</td>
                                <td>
                                    <span className={`badge ${user.role === 'admin' ? 'badge-primary' : 'badge-secondary'}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="text-sm">{formatDate(user.created_at)}</td>
                                <td>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={() => handleToggleRole(user.id, user.role)}
                                    >
                                        {user.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
