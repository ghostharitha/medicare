import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import styles from './MainLayout.module.css';

export default function MainLayout() {
    const { user } = useAuth();

    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className={styles.wrapper}>
            <Sidebar />
            <div className={styles.main}>
                <Topbar />
                <main className={styles.content}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
