import { useState, useEffect } from 'react';
import { appointmentService } from '../../services/appointmentService';
import toast from 'react-hot-toast';
import { CalendarDays, X, Calendar } from 'lucide-react';

const STATUS_LABELS = {
    PENDING: { label: 'Pending', badge: 'badge-pending' },
    CONFIRMED: { label: 'Confirmed', badge: 'badge-confirmed' },
    COMPLETED: { label: 'Completed', badge: 'badge-completed' },
    CANCELLED: { label: 'Cancelled', badge: 'badge-cancelled' },
    NO_SHOW: { label: 'No Show', badge: 'badge-noshow' },
};

export default function AppointmentHistory() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [cancelReason, setCancelReason] = useState('');

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = () => {
        setLoading(true);
        appointmentService.getMyAppointments()
            .then(res => setAppointments(res.data))
            .catch(() => toast.error('Failed to load appointments'))
            .finally(() => setLoading(false));
    };

    const handleCancelClick = (appointment) => {
        setSelectedAppointment(appointment);
        setShowCancelModal(true);
        setCancelReason('');
    };

    const handleCancelConfirm = async () => {
        if (!cancelReason.trim()) {
            toast.error('Please provide a cancellation reason');
            return;
        }

        setCancellingId(selectedAppointment.uuid);
        try {
            await appointmentService.cancelAppointment(selectedAppointment.uuid, cancelReason);
            toast.success('Appointment cancelled successfully');
            setShowCancelModal(false);
            loadAppointments();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to cancel appointment');
        } finally {
            setCancellingId(null);
        }
    };

    const handleReschedule = (appointment) => {
        // Store appointment data in sessionStorage for the booking page
        sessionStorage.setItem('rescheduleAppointment', JSON.stringify(appointment));
        window.location.href = '/patient/book?reschedule=true';
    };

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>Appointment History</h1>
                <p>All your past and upcoming appointments</p>
            </div>
            <div className="card">
                {loading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '20px 0' }}>
                        <div className="spinner" /> Loading appointments…
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon"><CalendarDays size={48} color="#94a3b8" /></div>
                        <p>You have no appointments yet. <a href="/patient/book">Book one now →</a></p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Doctor</th>
                                    <th>Notes</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map((a) => {
                                    const s = STATUS_LABELS[a.status] || { label: a.status, badge: '' };
                                    const isPending = a.status === 'PENDING';
                                    return (
                                        <tr key={a.uuid}>
                                            <td>{a.appointmentDate}</td>
                                            <td style={{ color: 'var(--color-text-muted)' }}>{a.startTime?.substring(0, 5)}</td>
                                            <td><strong>{a.doctorName}</strong></td>
                                            <td style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{a.notes || '—'}</td>
                                            <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                                            <td>
                                                {isPending && (
                                                    <div style={{ display: 'flex', gap: 8 }}>
                                                        <button
                                                            onClick={() => handleReschedule(a)}
                                                            className="btn-secondary"
                                                            style={{ padding: '6px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
                                                            title="Reschedule appointment"
                                                        >
                                                            <Calendar size={14} />
                                                            Reschedule
                                                        </button>
                                                        <button
                                                            onClick={() => handleCancelClick(a)}
                                                            className="btn-danger"
                                                            style={{ padding: '6px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
                                                            title="Cancel appointment"
                                                        >
                                                            <X size={14} />
                                                            Cancel
                                                        </button>
                                                    </div>
                                                )}
                                                {!isPending && <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>—</span>}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Cancel Confirmation Modal */}
            {showCancelModal && (
                <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
                        <h2 style={{ marginBottom: 16 }}>Cancel Appointment</h2>
                        <p style={{ marginBottom: 20, color: 'var(--color-text-muted)' }}>
                            Are you sure you want to cancel your appointment with <strong>{selectedAppointment?.doctorName}</strong> on {selectedAppointment?.appointmentDate} at {selectedAppointment?.startTime?.substring(0, 5)}?
                        </p>
                        <div style={{ marginBottom: 20 }}>
                            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                                Cancellation Reason <span style={{ color: 'var(--color-danger)' }}>*</span>
                            </label>
                            <textarea
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                placeholder="Please provide a reason for cancellation..."
                                rows={4}
                                style={{ width: '100%', padding: 12, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 14 }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowCancelModal(false)}
                                className="btn-secondary"
                                disabled={cancellingId}
                            >
                                Keep Appointment
                            </button>
                            <button
                                onClick={handleCancelConfirm}
                                className="btn-danger"
                                disabled={cancellingId || !cancelReason.trim()}
                            >
                                {cancellingId ? 'Cancelling...' : 'Cancel Appointment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
