import { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import styles from './Dashboard.module.css';
import { Users, Stethoscope, CalendarDays, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        userService.getAllUsers()
            .then(res => setUsers(res.data))
            .catch(() => toast.error('Failed to load user data'))
            .finally(() => setLoading(false));
    }, []);

    const totalUsers = users.length;
    const activeDoctors = users.filter(u => u.role === 'DOCTOR' && u.active).length;
    const inactive = users.filter(u => !u.active).length;
    const recentUsers = [...users].slice(-5).reverse();

    const stats = [
        { label: 'Total Users', value: loading ? '…' : totalUsers, icon: <Users size={24} />, color: '#dbeafe', textColor: '#1e40af' },
        { label: 'Active Doctors', value: loading ? '…' : activeDoctors, icon: <Stethoscope size={24} />, color: '#dcfce7', textColor: '#166534' },
        { label: 'Inactive Accounts', value: loading ? '…' : inactive, icon: <AlertTriangle size={24} />, color: '#fee2e2', textColor: '#991b1b' },
        { label: 'All Staff', value: loading ? '…' : users.filter(u => ['RECEPTIONIST'].includes(u.role)).length, icon: <CalendarDays size={24} />, color: '#fef9c3', textColor: '#854d0e' },
    ];

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>Admin Dashboard</h1>
                <p>System overview and management center</p>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                {stats.map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color, color: s.textColor }}>{s.icon}</div>
                        <div>
                            <div className="stat-label">{s.label}</div>
                            <div className="stat-value">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Users Table */}
            <div className="card" style={{ marginTop: 28 }}>
                <div className={styles.cardHeader}>
                    <h3>Recent Users</h3>
                    <a href="/admin/users" className={styles.viewAll}>View All →</a>
                </div>
                <div className="table-wrapper" style={{ marginTop: 16 }}>
                    {loading ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 0' }}>
                            <div className="spinner" /> Loading…
                        </div>
                    ) : (
                        <table>
                            <thead>
                                <tr><th>Name</th><th>Role</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                                {recentUsers.map((u) => (
                                    <tr key={u.uuid}>
                                        <td><strong>{u.firstName} {u.lastName}</strong></td>
                                        <td><code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{u.role}</code></td>
                                        <td><span className={`badge badge-${u.active ? 'active' : 'inactive'}`}>{u.active ? 'Active' : 'Inactive'}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
