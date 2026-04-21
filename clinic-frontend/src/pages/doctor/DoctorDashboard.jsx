import { useState, useEffect } from 'react';
import { ClipboardList, Clock, CheckCircle, Calendar, Inbox } from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import { userService } from '../../services/userService';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
    PENDING:   { label: 'Pending',   cls: 'badge-pending'   },
    CONFIRMED: { label: 'Confirmed', cls: 'badge-confirmed' },
    COMPLETED: { label: 'Completed', cls: 'badge-completed' },
    CANCELLED: { label: 'Cancelled', cls: 'badge-cancelled' },
    NO_SHOW:   { label: 'No Show',   cls: 'badge-noshow'    },
};

export default function DoctorDashboard() {
    const [appointments, setAppointments] = useState([]);
    const [apptLoading, setApptLoading] = useState(true);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        setApptLoading(true);
        appointmentService.getDoctorTodaySchedule()
            .then(res => setAppointments(res.data))
            .catch(() => toast.error('Failed to load appointments'))
            .finally(() => setApptLoading(false));

        userService.getProfile()
            .then(res => setProfile(res.data))
            .catch(() => {});
    }, []);

    const counts = {
        total:     appointments.length,
        pending:   appointments.filter(a => a.status === 'PENDING').length,
        confirmed: appointments.filter(a => a.status === 'CONFIRMED').length,
        completed: appointments.filter(a => a.status === 'COMPLETED').length,
    };

    // Next upcoming appointment (CONFIRMED or PENDING, earliest time)
    const upcoming = appointments
        .filter(a => a.status === 'CONFIRMED' || a.status === 'PENDING')
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))[0];

    const fmtTime = (t) => {
        if (!t) return '—';
        const s = Array.isArray(t)
            ? `${String(t[0]).padStart(2,'0')}:${String(t[1]).padStart(2,'0')}`
            : String(t).substring(0, 5);
        const [h, m] = s.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        return `${h % 12 || 12}:${String(m).padStart(2,'0')} ${ampm}`;
    };

    const statsData = [
        { label: "Today's Appointments", value: apptLoading ? '…' : counts.total,     icon: <ClipboardList size={24} />, color: '#dbeafe', textColor: '#1e40af' },
        { label: 'Pending',              value: apptLoading ? '…' : counts.pending,   icon: <Clock size={24} />,         color: '#fef9c3', textColor: '#854d0e' },
        { label: 'Confirmed',            value: apptLoading ? '…' : counts.confirmed, icon: <Calendar size={24} />,      color: '#dcfce7', textColor: '#166534' },
        { label: 'Completed Today',      value: apptLoading ? '…' : counts.completed, icon: <CheckCircle size={24} />,   color: '#f3e8ff', textColor: '#7e22ce' },
    ];

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>
                    {profile ? `Welcome, Dr. ${profile.firstName} ${profile.lastName}` : 'Doctor Dashboard'}
                </h1>
                <p>{today}</p>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
                {statsData.map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color, color: s.textColor }}>{s.icon}</div>
                        <div>
                            <div className="stat-label">{s.label}</div>
                            <div className="stat-value">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Next Appointment */}
            <div className="card" style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Next Appointment</h3>
                {apptLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="spinner spinner-sm" /><span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>Loading…</span>
                    </div>
                ) : !upcoming ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>No upcoming appointments for today.</p>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, background: '#f8fafc', borderRadius: '50%', color: '#002845', flexShrink: 0 }}>
                            <Calendar size={26} />
                        </div>
                        <div>
                            <p style={{ fontWeight: 600 }}>{upcoming.patientName}</p>
                            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 2 }}>
                                {fmtTime(upcoming.startTime)} · {upcoming.notes || 'No notes provided'}
                            </p>
                        </div>
                        <span className={`badge ${STATUS_CONFIG[upcoming.status]?.cls}`} style={{ marginLeft: 'auto' }}>
                            {STATUS_CONFIG[upcoming.status]?.label}
                        </span>
                    </div>
                )}
            </div>

            {/* Today's appointment list */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>Today's Schedule</h3>
                    <a href="/doctor/today" style={{ fontSize: 13, color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>View full schedule →</a>
                </div>
                {apptLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 28, justifyContent: 'center' }}>
                        <div className="spinner" /><span>Loading…</span>
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="empty-state" style={{ padding: 40 }}>
                        <div className="empty-icon"><Inbox size={44} color="#94a3b8" /></div>
                        <p>No appointments today.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'var(--color-surface-alt,#f8fafc)', borderBottom: '1px solid var(--color-border)' }}>
                                    {['Time', 'Patient', 'Notes', 'Status'].map(h => (
                                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map(appt => {
                                    const cfg = STATUS_CONFIG[appt.status] || { label: appt.status, cls: '' };
                                    return (
                                        <tr key={appt.uuid}
                                            style={{ borderBottom: '1px solid var(--color-border)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-alt,#f8fafc)'}
                                            onMouseLeave={e => e.currentTarget.style.background = ''}>
                                            <td style={{ padding: '12px 16px', fontWeight: 700 }}>{fmtTime(appt.startTime)}</td>
                                            <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: 14 }}>{appt.patientName}</td>
                                            <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--color-text-muted)' }}>{appt.notes || '—'}</td>
                                            <td style={{ padding: '12px 16px' }}><span className={`badge ${cfg.cls}`}>{cfg.label}</span></td>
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

