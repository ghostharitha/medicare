import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import styles from './AuthForms.module.css';
import { User } from 'lucide-react';

export default function PatientLoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const e = {};
        if (!form.email) e.email = 'Email is required';
        if (!form.password) e.password = 'Password is required';
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
        setErrors((p) => ({ ...p, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setLoading(true);
        try {
            const user = await login(form);
            toast.success(`Welcome back, ${user.firstName}!`);
            navigate('/patient', { replace: true });
        } catch (err) {
            const msg = err?.response?.data?.message || 'Invalid credentials. Please try again.';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fade-in">
            <div className={styles.formHeader} style={{ textAlign: 'center', marginBottom: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                    <div style={{ padding: '16px', background: '#dbeafe', color: '#1d4ed8', borderRadius: '50%' }}>
                        <User size={40} />
                    </div>
                </div>
                <h1 style={{ fontSize: '28px', color: '#0f172a', fontWeight: 800, marginBottom: '8px' }}>Patient Portal</h1>
                <p style={{ color: '#64748b', fontSize: '15px', lineHeight: '1.5' }}>
                    Sign in to book and manage your appointments securely.
                </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <div className="form-group" style={{ marginBottom: 16 }}>
                    <label className="form-label" htmlFor="email" style={{ fontSize: '13px', color: '#475569', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        Email Address
                    </label>
                    <input
                        id="email" name="email" type="email"
                        className={`form-control ${errors.email ? 'error' : ''}`}
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', width: '100%' }}
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <label className="form-label" htmlFor="password" style={{ fontSize: '13px', color: '#475569', fontWeight: 600 }}>
                            Password
                        </label>
                        <Link to="/forgot-password" style={{ color: '#0284c7', fontSize: '13px', fontWeight: 600, textDecoration: 'none' }}>Forgot password?</Link>
                    </div>
                    <input
                        id="password" name="password" type="password"
                        className={`form-control ${errors.password ? 'error' : ''}`}
                        placeholder="••••••••"
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                        style={{ padding: '14px 16px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', width: '100%' }}
                    />
                    {errors.password && <span className="form-error">{errors.password}</span>}
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{
                        width: '100%', marginTop: '24px', backgroundColor: '#0284c7', borderColor: '#0284c7',
                        borderRadius: '12px', padding: '14px', fontSize: '16px', fontWeight: 600,
                        justifyContent: 'center', transition: 'background-color 0.2s', boxShadow: '0 4px 6px -1px rgba(2, 132, 199, 0.2)'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0369a1'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#0284c7'}
                    disabled={loading}
                >
                    {loading ? <><div className="spinner spinner-sm" style={{ marginRight: '8px' }} /> Signing in…</> : 'Access Patient Portal'}
                </button>
            </form>

            <div style={{ marginTop: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Link to="/register" style={{ color: '#0284c7', fontWeight: 600, fontSize: '14px', textDecoration: 'none' }}>Create an Account</Link>
                <Link to="/login" style={{ color: '#64748b', fontSize: '14px', textDecoration: 'none' }}>← Back to Role Selection</Link>
            </div>
        </div>
    );
}
