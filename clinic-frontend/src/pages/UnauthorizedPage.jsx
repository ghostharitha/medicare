import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
            <div style={{ textAlign: 'center', padding: '48px 24px' }}>
                <div style={{ fontSize: 72, marginBottom: 16 }}>🚫</div>
                <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Access Denied</h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 28, maxWidth: 360, margin: '0 auto 28px' }}>
                    You don't have permission to view this page. Please contact your system administrator.
                </p>
                <Link to="/login" className="btn btn-primary">← Back to Login</Link>
            </div>
        </div>
    );
}
