import { useState, useEffect, useCallback } from 'react';
import { appointmentService } from '../../services/appointmentService';
import toast from 'react-hot-toast';
import { CalendarDays, RefreshCw, CheckCircle, XCircle, Inbox, Search } from 'lucide-react';

const STATUS_CONFIG = {
    PENDING:   { label: 'Pending',   badge: 'badge-pending'   },
    CONFIRMED: { label: 'Confirmed', badge: 'badge-confirmed' },
    COMPLETED: { label: 'Completed', badge: 'badge-completed' },
    CANCELLED: { label: 'Cancelled', badge: 'badge-cancelled' },
    NO_SHOW:   { label: 'No Show',   badge: 'badge-noshow'    },
};

export default function ManageAppointments() {
    const today = new Date().toISOString().split('T')[0];

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterDate, setFilterDate] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [search, setSearch] = useState('');

    // Cancel modal state
    const [cancelTarget, setCancelTarget] = useState(null); // appointment to cancel
    const [cancelReason, setCancelReason] = useState('');
    const [cancelLoading, setCancelLoading] = useState(false);

    // Reschedule modal state
    const [rescheduleTarget, setRescheduleTarget] = useState(null);
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');
    const [rescheduleLoading, setRescheduleLoading] = useState(false);

    const load = useCallback(() => {
        setLoading(true);
        const params = {};
        if (filterDate) params.date = filterDate;
        appointmentService.getAllAppointments(params)
            .then(res => setAppointments(res.data))
            .catch(() => toast.error('Failed to load appointments'))
            .finally(() => setLoading(false));
    }, [filterDate]);

    useEffect(() => { load(); }, [load]);

    const filtered = appointments.filter(a => {
        if (filterStatus && a.status !== filterStatus) return false;
        if (search) {
            const q = search.toLowerCase();
            return `${a.patientName} ${a.doctorName}`.toLowerCase().includes(q);
        }
        return true;
    });

    const handleConfirm = async (appt) => {
        try {
            const res = await appointmentService.confirmAppointment(appt.uuid);
            setAppointments(prev => prev.map(a => a.uuid === appt.uuid ? res.data : a));
            toast.success(`Confirmed appointment for ${appt.patientName}`);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to confirm');
        }
    };

    const handleCancelSubmit = async () => {
        if (!cancelReason.trim()) { toast.error('Please provide a cancellation reason'); return; }
        setCancelLoading(true);
        try {
            const res = await appointmentService.cancelAppointment(cancelTarget.uuid, cancelReason);
            setAppointments(prev => prev.map(a => a.uuid === cancelTarget.uuid ? res.data : a));
            toast.success('Appointment cancelled');
            setCancelTarget(null);
            setCancelReason('');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to cancel');
        } finally {
            setCancelLoading(false);
        }
    };

    const handleRescheduleSubmit = async () => {
        if (!newDate || !newTime) { toast.error('Please select a new date and time'); return; }
        setRescheduleLoading(true);
        try {
            const res = await appointmentService.rescheduleAppointment(rescheduleTarget.uuid, {
                appointmentDate: newDate,
                startTime: newTime,
            });
            setAppointments(prev => prev.map(a => a.uuid === rescheduleTarget.uuid ? res.data : a));
            toast.success('Appointment rescheduled');
            setRescheduleTarget(null);
            setNewDate('');
            setNewTime('');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to reschedule');
        } finally {
            setRescheduleLoading(false);
        }
    };

    const counts = {
        PENDING:   appointments.filter(a => a.status === 'PENDING').length,
        CONFIRMED: appointments.filter(a => a.status === 'CONFIRMED').length,
        COMPLETED: appointments.filter(a => a.status === 'COMPLETED').length,
        CANCELLED: appointments.filter(a => a.status === 'CANCELLED').length,
    };

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>Manage Appointments</h1>
                <p>Confirm, cancel, and reschedule appointments</p>
            </div>

            {/* Summary chips */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                {[
                    { status: '', label: 'All', count: appointments.length, color: '#1e40af', bg: '#dbeafe' },
                    { status: 'PENDING',   label: 'Pending',   count: counts.PENDING,   color: '#854d0e', bg: '#fef9c3' },
                    { status: 'CONFIRMED', label: 'Confirmed', count: counts.CONFIRMED, color: '#166534', bg: '#dcfce7' },
                    { status: 'COMPLETED', label: 'Completed', count: counts.COMPLETED, color: '#1e3a5f', bg: '#e0f2fe' },
                    { status: 'CANCELLED', label: 'Cancelled', count: counts.CANCELLED, color: '#991b1b', bg: '#fee2e2' },
                ].map(chip => (
                    <button
                        key={chip.status}
                        onClick={() => setFilterStatus(chip.status)}
                        style={{
                            padding: '6px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                            background: filterStatus === chip.status ? chip.color : chip.bg,
                            color: filterStatus === chip.status ? '#fff' : chip.color,
                            transition: 'all 0.15s',
                        }}
                    >
                        {chip.label} <span style={{ opacity: 0.8 }}>({chip.count})</span>
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="card" style={{ padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 220px' }}>
                    <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--color-text-muted)' }} />
                    <input className="form-control" style={{ paddingLeft: 32, fontSize: 13 }} placeholder="Search patient or doctor…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CalendarDays size={15} color="var(--color-text-muted)" />
                    <input type="date" className="form-control" style={{ fontSize: 13, width: 160 }} value={filterDate} onChange={e => setFilterDate(e.target.value)} />
                    {filterDate && <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 10px' }} onClick={() => setFilterDate('')}>Clear</button>}
                </div>
                <button className="btn btn-outline" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }} onClick={load}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {/* Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 32, justifyContent: 'center' }}>
                        <div className="spinner" /><span>Loading appointments…</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state" style={{ padding: 48 }}>
                        <div className="empty-icon"><Inbox size={48} color="#94a3b8" /></div>
                        <p>No appointments found.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'var(--color-surface-alt, #f8fafc)', borderBottom: '1px solid var(--color-border)' }}>
                                    {['Patient', 'Doctor', 'Date', 'Time', 'Status', 'Actions'].map(h => (
                                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(appt => {
                                    const cfg = STATUS_CONFIG[appt.status] || { label: appt.status, badge: '' };
                                    const canConfirm = appt.status === 'PENDING';
                                    const canCancel  = appt.status === 'PENDING' || appt.status === 'CONFIRMED';
                                    const canReschedule = appt.status === 'PENDING' || appt.status === 'CONFIRMED';
                                    return (
                                        <tr key={appt.uuid} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-alt, #f8fafc)'}
                                            onMouseLeave={e => e.currentTarget.style.background = ''}>
                                            <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600 }}>{appt.patientName}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 14, color: 'var(--color-text-muted)' }}>{appt.doctorName}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, whiteSpace: 'nowrap' }}>{appt.appointmentDate}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, whiteSpace: 'nowrap' }}>{String(appt.startTime).substring(0, 5)}</td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <span className={`badge ${cfg.badge}`}>{cfg.label}</span>
                                            </td>
                                            <td style={{ padding: '10px 16px' }}>
                                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                                    {canConfirm && (
                                                        <button
                                                            className="btn btn-primary"
                                                            style={{ padding: '4px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                                                            onClick={() => handleConfirm(appt)}
                                                        >
                                                            <CheckCircle size={12} /> Confirm
                                                        </button>
                                                    )}
                                                    {canReschedule && (
                                                        <button
                                                            className="btn btn-outline"
                                                            style={{ padding: '4px 12px', fontSize: 12 }}
                                                            onClick={() => { setRescheduleTarget(appt); setNewDate(appt.appointmentDate); setNewTime(String(appt.startTime).substring(0, 5)); }}
                                                        >
                                                            Reschedule
                                                        </button>
                                                    )}
                                                    {canCancel && (
                                                        <button
                                                            className="btn btn-ghost"
                                                            style={{ padding: '4px 12px', fontSize: 12, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4 }}
                                                            onClick={() => { setCancelTarget(appt); setCancelReason(''); }}
                                                        >
                                                            <XCircle size={12} /> Cancel
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Cancel Modal */}
            {cancelTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ maxWidth: 440, width: '90%', padding: 28 }}>
                        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Cancel Appointment</h3>
                        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 16 }}>
                            {cancelTarget.patientName} with {cancelTarget.doctorName} on {cancelTarget.appointmentDate} at {String(cancelTarget.startTime).substring(0, 5)}
                        </p>
                        <div className="form-group" style={{ marginBottom: 20 }}>
                            <label className="form-label">Reason for Cancellation *</label>
                            <textarea
                                className="form-control"
                                rows={3}
                                placeholder="Brief reason…"
                                value={cancelReason}
                                onChange={e => setCancelReason(e.target.value)}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost" onClick={() => setCancelTarget(null)}>Dismiss</button>
                            <button
                                className="btn btn-primary"
                                style={{ background: '#dc2626', borderColor: '#dc2626' }}
                                onClick={handleCancelSubmit}
                                disabled={cancelLoading}
                            >
                                {cancelLoading ? <div className="spinner spinner-sm" /> : 'Cancel Appointment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reschedule Modal */}
            {rescheduleTarget && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ maxWidth: 440, width: '90%', padding: 28 }}>
                        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Reschedule Appointment</h3>
                        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 16 }}>
                            {rescheduleTarget.patientName} with {rescheduleTarget.doctorName}
                        </p>
                        <div className="form-group" style={{ marginBottom: 14 }}>
                            <label className="form-label">New Date *</label>
                            <input type="date" className="form-control" min={today} value={newDate} onChange={e => setNewDate(e.target.value)} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 20 }}>
                            <label className="form-label">New Time (HH:MM) *</label>
                            <input type="time" className="form-control" value={newTime} onChange={e => setNewTime(e.target.value)} />
                        </div>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost" onClick={() => setRescheduleTarget(null)}>Dismiss</button>
                            <button
                                className="btn btn-primary"
                                onClick={handleRescheduleSubmit}
                                disabled={rescheduleLoading}
                            >
                                {rescheduleLoading ? <div className="spinner spinner-sm" /> : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

