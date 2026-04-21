import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';
import styles from './AuthForms.module.css';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) { setError('Email is required'); return; }

        setLoading(true);
        try {
            await authService.forgotPassword({ email });
            setSent(true);
            // Always show success (prevent email enumeration)
            toast.success('If this email exists, a reset link has been sent.');
        } catch {
            // Intentionally generic
            toast.success('If this email exists, a reset link has been sent.');
            setSent(true);
        } finally {
            setLoading(false);
        }
    };

    if (sent) {
        return (
            <div className="fade-in" style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 52, marginBottom: 16 }}>📧</div>
                <h2 style={{ marginBottom: 8, fontSize: 20, fontWeight: 700 }}>Check your inbox</h2>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 24, fontSize: 14 }}>
                    We sent a password reset link to <strong>{email}</strong>.
                    The link expires in 15 minutes.
                </p>
                <Link to="/login" className={styles.link}>← Back to login</Link>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className={styles.formHeader}>
                <h1>Forgot Password?</h1>
                <p>Enter your email and we'll send you a reset link</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <div className="form-group" style={{ marginBottom: 20 }}>
                    <label className="form-label" htmlFor="email">
                        Email address <span className="required">*</span>
                    </label>
                    <input
                        id="email" type="email"
                        className={`form-control ${error ? 'error' : ''}`}
                        placeholder="you@clinic.com"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    />
                    {error && <span className="form-error">{error}</span>}
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                    disabled={loading}
                >
                    {loading ? <><div className="spinner spinner-sm" /> Sending…</> : 'Send Reset Link'}
                </button>
            </form>

            <p className={styles.switchText}>
                <Link to="/login" className={styles.link}>← Back to login</Link>
            </p>
        </div>
    );
}
