import { useState, useEffect } from 'react';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';
import { UserPlus, Trash2, CheckCircle, XCircle } from 'lucide-react';

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '', role: 'RECEPTIONIST' });
    const [creating, setCreating] = useState(false);
    const [search, setSearch] = useState('');

    const fetchUsers = () => {
        setLoading(true);
        userService.getAllUsers()
            .then(res => setUsers(res.data))
            .catch(() => toast.error('Failed to load users'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleActivate = async (uuid) => {
        try { await userService.activateUser(uuid); fetchUsers(); toast.success('User activated'); }
        catch { toast.error('Failed to activate'); }
    };
    const handleDeactivate = async (uuid) => {
        try { await userService.deactivateUser(uuid); fetchUsers(); toast.success('User deactivated'); }
        catch { toast.error('Failed to deactivate'); }
    };
    const handleDelete = async (uuid) => {
        if (!window.confirm('Delete this user permanently?')) return;
        try { await userService.deleteUser(uuid); fetchUsers(); toast.success('User deleted'); }
        catch { toast.error('Failed to delete'); }
    };
    const handleCreate = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await userService.createStaff(form);
            toast.success('Staff account created');
            setShowCreate(false);
            setForm({ firstName: '', lastName: '', email: '', password: '', phone: '', role: 'RECEPTIONIST' });
            fetchUsers();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to create user');
        } finally { setCreating(false); }
    };

    const filtered = users.filter(u =>
        `${u.firstName} ${u.lastName} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>User Management</h1>
                <p>Create, activate, and manage all system users</p>
            </div>

            {/* Toolbar */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                    className="form-control"
                    style={{ maxWidth: 320 }}
                    placeholder="Search by name, email, or role…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={() => setShowCreate(s => !s)}>
                    <UserPlus size={16} /> {showCreate ? 'Cancel' : 'Create Staff'}
                </button>
            </div>

            {/* Create Staff Form */}
            {showCreate && (
                <div className="card" style={{ marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>New Staff Account</h3>
                    <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                        <div className="form-group"><label className="form-label">First Name</label><input className="form-control" value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} required /></div>
                        <div className="form-group"><label className="form-label">Last Name</label><input className="form-control" value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} required /></div>
                        <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-control" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required /></div>
                        <div className="form-group"><label className="form-label">Password</label><input type="password" className="form-control" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required /></div>
                        <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
                        <div className="form-group">
                            <label className="form-label">Role</label>
                            <select className="form-control" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                                <option value="RECEPTIONIST">Receptionist</option>
                                <option value="PHARMACIST">Pharmacist</option>
                                <option value="DOCTOR">Doctor</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button type="submit" className="btn btn-primary" disabled={creating} style={{ width: '100%' }}>
                                {creating ? 'Creating…' : 'Create Account'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Users Table */}
            <div className="card">
                {loading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 0' }}>
                        <div className="spinner" /> Loading users…
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '32px 0' }}>No users found.</td></tr>
                                ) : filtered.map((u) => (
                                    <tr key={u.uuid}>
                                        <td><strong>{u.firstName} {u.lastName}</strong></td>
                                        <td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{u.email}</td>
                                        <td><code style={{ fontSize: 12, background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>{u.role}</code></td>
                                        <td><span className={`badge badge-${u.active ? 'active' : 'inactive'}`}>{u.active ? 'Active' : 'Inactive'}</span></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                {u.active
                                                    ? <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => handleDeactivate(u.uuid)} title="Deactivate"><XCircle size={14} /> Disable</button>
                                                    : <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => handleActivate(u.uuid)} title="Activate"><CheckCircle size={14} /> Enable</button>}
                                                <button className="btn btn-ghost" style={{ padding: '4px 8px', fontSize: 12, color: '#dc2626' }} onClick={() => handleDelete(u.uuid)} title="Delete"><Trash2 size={14} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
