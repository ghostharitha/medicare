import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import styles from './Sidebar.module.css';
import logo from '../../assets/logo.png';
import {
    LayoutDashboard, Users, CalendarDays, Stethoscope,
    ClipboardList, FolderOpen, Home, PlusSquare,
    Pill, Package, Calendar, TestTube2, User as UserIcon, LogOut,
    HelpCircle, MessageSquare
} from 'lucide-react';

const NAV_CONFIG = {
    ADMIN: [
        { label: 'Dashboard', to: '/admin', icon: <LayoutDashboard size={20} /> },
        { label: 'User Management', to: '/admin/users', icon: <Users size={20} /> },
        { label: 'Doctor Schedules', to: '/admin/schedule', icon: <CalendarDays size={20} /> },
    ],
    DOCTOR: [
        { label: 'Dashboard', to: '/doctor', icon: <LayoutDashboard size={20} /> },
        { label: "Today's Schedule", to: '/doctor/today', icon: <ClipboardList size={20} /> },
    ],
    RECEPTIONIST: [
        { label: 'Dashboard', to: '/receptionist', icon: <Home size={20} /> },
        { label: 'Book Appointment', to: '/receptionist/book', icon: <PlusSquare size={20} /> },
        { label: 'Manage Appointments', to: '/receptionist/manage', icon: <ClipboardList size={20} /> },
    ],

    PATIENT: [
        { label: 'Dashboard', to: '/patient', icon: <Home size={20} /> },
        { label: 'Book Doctor', to: '/patient/book', icon: <Calendar size={20} /> },
        { label: 'My Appointments', to: '/patient/history', icon: <ClipboardList size={20} /> },
        { label: 'My Profile', to: '/patient/profile', icon: <UserIcon size={20} /> },
    ],

};

const ROLE_LABEL = {
    ADMIN: 'Administrator',
    DOCTOR: 'Doctor',
    RECEPTIONIST: 'Receptionist',
    PATIENT: 'Patient',
};

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const navItems = NAV_CONFIG[user?.role] || [];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className={styles.sidebar}>
            {/* Logo */}
            <div 
                className={styles.logo} 
                style={{ padding: '24px 16px', display: 'flex', justifyContent: 'center', cursor: 'pointer' }}
                onClick={() => navigate('/')}
                title="Go to Home"
            >
                <img src={logo} alt="Smart Clinic Logo" style={{ width: '100%', maxWidth: '160px', height: 'auto', objectFit: 'contain' }} />
            </div>

            {/* Role Badge */}
            <div className={styles.roleBadge}>
                <div className={styles.roleAvatar}>
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <div className={styles.roleInfo}>
                    <span className={styles.userName}>
                        {user?.firstName} {user?.lastName}
                    </span>
                    <span className={styles.roleLabel}>{ROLE_LABEL[user?.role]}</span>
                </div>
            </div>

            {/* Nav Links */}
            <nav className={styles.nav}>
                <span className={styles.navSection}>Main Menu</span>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to.split('/').length === 2}
                        className={({ isActive }) =>
                            `${styles.navItem} ${isActive ? styles.active : ''}`
                        }
                    >
                        <span className={styles.navIcon}>{item.icon}</span>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Logout */}
            <button className={styles.logout} onClick={handleLogout}>
                <span style={{ display: 'flex', alignItems: 'center' }}><LogOut size={18} /></span>
                <span>Logout</span>
            </button>
        </aside>
    );
}
