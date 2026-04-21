import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import styles from './AuthLayout.module.css';

const ROLE_HOME = {
    ADMIN: '/admin',
    DOCTOR: '/doctor',
    RECEPTIONIST: '/receptionist',
    PHARMACIST: '/pharmacist',
    PATIENT: '/patient',
};

export default function AuthLayout() {
    const { user } = useAuth();

    // Redirect already-logged-in users to their dashboard
    if (user) {
        return <Navigate to={ROLE_HOME[user.role] || '/patient'} replace />;
    }

    return (
        <div className={styles.wrapper}>
            {/* Left panel – branding */}
            <div className={styles.brand}>
                <div className={styles.brandContent}>
                    {/* Background floating logo removed per user request */}
                </div>
                <img src="/src/assets/login-hero.png" alt="Medical Technology" className={styles.brandImage} />
            </div>

            {/* Right panel – form */}
            <div className={styles.formPanel}>
                <div className={styles.formBox}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
