import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AuthLayout from '../layouts/AuthLayout';
import MainLayout from '../layouts/MainLayout';
import Spinner from '../components/common/Spinner';

// ── Public Pages ───────────────────────────────────────────
import HomePage from '../pages/HomePage';
const AvailableDoctors = lazy(() => import('../pages/public/AvailableDoctors'));

// ── Auth Pages (eager – small) ───────────────────────────────
import RoleSelectionPage from '../pages/auth/RoleSelectionPage';
import AdminLoginPage from '../pages/auth/AdminLoginPage';
import DoctorLoginPage from '../pages/auth/DoctorLoginPage';
import PatientLoginPage from '../pages/auth/PatientLoginPage';
import StaffLoginPage from '../pages/auth/StaffLoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

// ── Dashboard Pages (lazy loaded per role) ───────────────────
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('../pages/admin/UserManagement'));
const DoctorScheduleMgmt = lazy(() => import('../pages/admin/DoctorScheduleMgmt'));

const DoctorDashboard = lazy(() => import('../pages/doctor/DoctorDashboard'));

const TodayAppointments = lazy(() => import('../pages/doctor/TodayAppointments'));

const ReceptionistDashboard = lazy(() => import('../pages/receptionist/ReceptionistDashboard'));
const BookAppointment = lazy(() => import('../pages/receptionist/BookAppointment'));
const ManageAppointments = lazy(() => import('../pages/receptionist/ManageAppointments'));

// Removed Pharmacist routes

const PatientDashboard = lazy(() => import('../pages/patient/PatientDashboard'));
const PatientBooking = lazy(() => import('../pages/patient/PatientBooking'));

const AppointmentHistory = lazy(() => import('../pages/patient/AppointmentHistory'));
const PatientProfile = lazy(() => import('../pages/patient/PatientProfile'));


const UnauthorizedPage = lazy(() => import('../pages/UnauthorizedPage'));

const PageLoader = () => (
    <div className="loading-center"><div className="spinner" /></div>
);

export default function AppRoutes() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                {/* ── Public Landing Page ──────── */}
                <Route path="/" element={<HomePage />} />
                <Route path="/doctors" element={<AvailableDoctors />} />

                {/* ── Auth Pages ───────────────────────────── */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<RoleSelectionPage />} />
                    <Route path="/login/admin" element={<AdminLoginPage />} />
                    <Route path="/login/doctor" element={<DoctorLoginPage />} />
                    <Route path="/login/patient" element={<PatientLoginPage />} />
                    <Route path="/login/staff" element={<StaffLoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                </Route>

                {/* ── Protected Pages inside MainLayout ────── */}
                <Route element={<MainLayout />}>
                    {/* ADMIN */}
                    <Route element={<ProtectedRoute roles={['ADMIN']} />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/users" element={<UserManagement />} />
                        <Route path="/admin/schedule" element={<DoctorScheduleMgmt />} />
                    </Route>

                    {/* DOCTOR */}
                    <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
                        <Route path="/doctor" element={<DoctorDashboard />} />
                        <Route path="/doctor/today" element={<TodayAppointments />} />

                    </Route>

                    {/* RECEPTIONIST */}
                    <Route element={<ProtectedRoute roles={['RECEPTIONIST']} />}>
                        <Route path="/receptionist" element={<ReceptionistDashboard />} />
                        <Route path="/receptionist/book" element={<BookAppointment />} />
                        <Route path="/receptionist/manage" element={<ManageAppointments />} />
                    </Route>

// Removed Pharmacist Route

                    {/* PATIENT */}
                    <Route element={<ProtectedRoute roles={['PATIENT']} />}>
                        <Route path="/patient" element={<PatientDashboard />} />
                        <Route path="/patient/book" element={<PatientBooking />} />

                        <Route path="/patient/history" element={<AppointmentHistory />} />

                        <Route path="/patient/profile" element={<PatientProfile />} />
                    </Route>
                </Route>

                {/* ── Misc ─────────────────────────────────── */}
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
}
