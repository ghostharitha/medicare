import { Link } from 'react-router-dom';
import { User, Stethoscope, ShieldPlus, Users } from 'lucide-react';
import logo from '../../assets/logo.png';

export default function RoleSelectionPage() {
    return (
        <div className="fade-in" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                <img src={logo} alt="Smart Clinic Logo" style={{ width: '100%', maxWidth: '240px', height: '80px', objectFit: 'contain' }} />
            </div>
            <h1 style={{ fontSize: '28px', color: '#0f172a', fontWeight: 800, marginBottom: '8px' }}>Select Portal</h1>
            <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '32px' }}>Choose your role to login</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <Link to="/login/patient" className="role-card" style={{ padding: '24px', borderRadius: '16px', border: '2px solid #e2e8f0', textDecoration: 'none', color: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s' }}>
                    <div style={{ padding: '16px', background: '#dbeafe', color: '#1d4ed8', borderRadius: '50%' }}>
                        <User size={32} />
                    </div>
                    <span style={{ fontWeight: 600 }}>Patient</span>
                </Link>
                <Link to="/login/doctor" className="role-card" style={{ padding: '24px', borderRadius: '16px', border: '2px solid #e2e8f0', textDecoration: 'none', color: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s' }}>
                    <div style={{ padding: '16px', background: '#dcfce7', color: '#15803d', borderRadius: '50%' }}>
                        <Stethoscope size={32} />
                    </div>
                    <span style={{ fontWeight: 600 }}>Doctor</span>
                </Link>
                <Link to="/login/admin" className="role-card" style={{ padding: '24px', borderRadius: '16px', border: '2px solid #e2e8f0', textDecoration: 'none', color: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s' }}>
                    <div style={{ padding: '16px', background: '#fef3c7', color: '#b45309', borderRadius: '50%' }}>
                        <ShieldPlus size={32} />
                    </div>
                    <span style={{ fontWeight: 600 }}>Admin</span>
                </Link>
                <Link to="/login/staff" className="role-card" style={{ padding: '24px', borderRadius: '16px', border: '2px solid #e2e8f0', textDecoration: 'none', color: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', transition: 'all 0.2s' }}>
                    <div style={{ padding: '16px', background: '#f3e8ff', color: '#7e22ce', borderRadius: '50%' }}>
                        <Users size={32} />
                    </div>
                    <span style={{ fontWeight: 600 }}>Staff</span>
                </Link>
            </div>
            <style>{`
                .role-card:hover { border-color: #0284c7 !important; transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
            `}</style>
        </div>
    );
}
