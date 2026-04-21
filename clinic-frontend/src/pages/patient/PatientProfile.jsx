import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';

const PHONE_REGEX = /^(07)[0-9]{8}$/;

export default function PatientProfile() {
    const { user, updateUserLocally } = useAuth();
    const [form, setForm] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phone: user?.phone || '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.phone && !PHONE_REGEX.test(form.phone)) {
            toast.error('Please enter a valid 10-digit Sri Lankan phone number (e.g., 0712345678).');
            return;
        }

        setLoading(true);
        try {
            await userService.updateProfile(form);
            updateUserLocally(form);
            toast.success('Profile updated successfully!');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Update failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>My Profile</h1>
                <p>Update your personal information</p>
            </div>

            <div className="card" style={{ maxWidth: 540 }}>
                {/* Avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: '1px solid var(--color-border)' }}>
                    <div style={{
                        width: 64, height: 64, borderRadius: '50%', background: 'var(--color-primary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 22, fontWeight: 700, color: '#fff',
                    }}>
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>
                    <div>
                        <p style={{ fontWeight: 700, fontSize: 17 }}>{user?.firstName} {user?.lastName}</p>
                        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{user?.email}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label className="form-label">First Name</label>
                            <input name="firstName" className="form-control" value={form.firstName} onChange={handleChange} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label className="form-label">Last Name</label>
                            <input name="lastName" className="form-control" value={form.lastName} onChange={handleChange} />
                        </div>
                    </div>
                    <div className="form-group" style={{ marginBottom: 20 }}>
                        <label className="form-label">Phone</label>
                        <input name="phone" className="form-control" placeholder="07XXXXXXXX" value={form.phone} onChange={handleChange} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 24 }}>
                        <label className="form-label">Email</label>
                        <input className="form-control" value={user?.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                        <span className="form-error" style={{ color: 'var(--color-text-muted)' }}>Email cannot be changed</span>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Saving…' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
}
