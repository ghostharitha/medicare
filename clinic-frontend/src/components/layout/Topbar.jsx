import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import styles from './Topbar.module.css';
import { Home, User as UserIcon, LogOut } from 'lucide-react';

const ROLE_HOME = {
    ADMIN: '/admin', DOCTOR: '/doctor',
    RECEPTIONIST: '/receptionist', PHARMACIST: '/pharmacist', PATIENT: '/patient',
};

export default function Topbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const goHome = () => navigate(ROLE_HOME[user?.role] || '/patient');

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    return (
        <header className={styles.topbar}>
            <div className={styles.left}>
                <p className={styles.date}>{today}</p>
            </div>

            <div className={styles.right}>
                {/* Profile Dropdown */}
                <div className={styles.profileWrap} ref={ref}>
                    <button className={styles.profileBtn} onClick={() => setOpen((v) => !v)}>
                        <div className={styles.avatar}>
                            {user?.firstName?.[0]}{user?.lastName?.[0]}
                        </div>
                        <div className={styles.profileInfo}>
                            <span className={styles.profileName}>
                                {user?.firstName} {user?.lastName}
                            </span>
                            <span className={styles.profileRole}>{user?.role}</span>
                        </div>
                        <span className={styles.chevron}>{open ? '▲' : '▼'}</span>
                    </button>

                    {open && (
                        <div className={styles.dropdown}>
                            <button className={styles.dropItem} onClick={goHome} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Home size={16} /> Dashboard
                            </button>
                            {user?.role === 'PATIENT' && (
                                <button className={styles.dropItem} onClick={() => { navigate('/patient/profile'); setOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <UserIcon size={16} /> My Profile
                                </button>
                            )}
                            <div className={styles.divider} />
                            <button className={`${styles.dropItem} ${styles.danger}`} onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
