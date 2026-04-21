import { useState, useEffect } from 'react';
import { appointmentService } from '../../services/appointmentService';
import toast from 'react-hot-toast';
import { Inbox, RefreshCw } from 'lucide-react';

const STATUS_CONFIG = {
    PENDING:   { label: 'Pending',   cls: 'badge-pending'   },
    CONFIRMED: { label: 'Confirmed', cls: 'badge-confirmed' },
    COMPLETED: { label: 'Completed', cls: 'badge-completed' },
    CANCELLED: { label: 'Cancelled', cls: 'badge-cancelled' },
    NO_SHOW:   { label: 'No Show',   cls: 'badge-noshow'    },
};

export default function TodayAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null); // uuid of in-progress action

    const load = () => {
        setLoading(true);
        appointmentService.getDoctorTodaySchedule()
            .then(res => setAppointments(res.data))
            .catch(() => toast.error('Failed to load today\'s schedule'))
            .finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, []);

    const handleComplete = async (appt) => {
        setActionLoading(appt.uuid);
        try {
            const res = await appointmentService.completeAppointment(appt.uuid);
            setAppointments(prev => prev.map(a => a.uuid === appt.uuid ? res.data : a));
            toast.success(`Marked as completed`);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to update');
        } finally {
            setActionLoading(null);
        }
    };

    const handleNoShow = async (appt) => {
        setActionLoading(appt.uuid);
        try {
            const res = await appointmentService.markNoShow(appt.uuid);
            setAppointments(prev => prev.map(a => a.uuid === appt.uuid ? res.data : a));
            toast.success('Marked as no-show');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to update');
        } finally {
            setActionLoading(null);
        }
    };

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const counts = {
        total:     appointments.length,
        completed: appointments.filter(a => a.status === 'COMPLETED').length,
        confirmed: appointments.filter(a => a.status === 'CONFIRMED').length,
        pending:   appointments.filter(a => a.status === 'PENDING').length,
    };

    return (
        <div className="fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h1>Today's Schedule</h1>
                    <p>{today}</p>
                </div>
                <button className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }} onClick={load}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </div>

            {/* Summary chips */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                {[
                    { label: 'Total',     value: counts.total,     bg: '#dbeafe', color: '#1e40af' },
                    { label: 'Confirmed', value: counts.confirmed, bg: '#dcfce7', color: '#166534' },
                    { label: 'Completed', value: counts.completed, bg: '#e0f2fe', color: '#1e3a5f' },
                    { label: 'Pending',   value: counts.pending,   bg: '#fef9c3', color: '#854d0e' },
                ].map(c => (
                    <div key={c.label} style={{ padding: '8px 16px', borderRadius: 20, background: c.bg, color: c.color, fontSize: 13, fontWeight: 600 }}>
                        {c.label}: {c.value}
                    </div>
                ))}
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 40, justifyContent: 'center' }}>
                        <div className="spinner" /><span>Loading schedule…</span>
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="empty-state" style={{ padding: 56 }}>
                        <div className="empty-icon"><Inbox size={52} color="#94a3b8" /></div>
                        <p>No appointments scheduled for today.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'var(--color-surface-alt, #f8fafc)', borderBottom: '1px solid var(--color-border)' }}>
                                    {['Time', 'Patient', 'Notes / Complaint', 'Status', 'Actions'].map(h => (
                                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map(appt => {
                                    const cfg = STATUS_CONFIG[appt.status] || { label: appt.status, cls: '' };
                                    const busy = actionLoading === appt.uuid;
                                    const timeStr = appt.startTime
                                        ? (Array.isArray(appt.startTime)
                                            ? `${String(appt.startTime[0]).padStart(2,'0')}:${String(appt.startTime[1]).padStart(2,'0')}`
                                            : String(appt.startTime).substring(0, 5))
                                        : '—';
                                    return (
                                        <tr key={appt.uuid}
                                            style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-alt, #f8fafc)'}
                                            onMouseLeave={e => e.currentTarget.style.background = ''}>
                                            <td style={{ padding: '13px 16px', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap' }}>{timeStr}</td>
                                            <td style={{ padding: '13px 16px', fontWeight: 600, fontSize: 14 }}>{appt.patientName}</td>
                                            <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--color-text-muted)', maxWidth: 260 }}>
                                                {appt.notes || <span style={{ fontStyle: 'italic' }}>—</span>}
                                            </td>
                                            <td style={{ padding: '13px 16px' }}>
                                                <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
                                            </td>
                                            <td style={{ padding: '10px 16px' }}>
                                                <div style={{ display: 'flex', gap: 8 }}>
                                                    {appt.status === 'CONFIRMED' && (
                                                        <button
                                                            className="btn btn-primary"
                                                            style={{ padding: '4px 12px', fontSize: 12 }}
                                                            disabled={busy}
                                                            onClick={() => handleComplete(appt)}
                                                        >
                                                            {busy ? <div className="spinner spinner-sm" /> : '✓ Complete'}
                                                        </button>
                                                    )}
                                                    {(appt.status === 'CONFIRMED' || appt.status === 'PENDING') && (
                                                        <button
                                                            className="btn btn-ghost"
                                                            style={{ padding: '4px 12px', fontSize: 12, color: '#92400e' }}
                                                            disabled={busy}
                                                            onClick={() => handleNoShow(appt)}
                                                        >
                                                            No Show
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
        </div>
    );
}
