import { ClipboardList, Clock, CheckCircle, XCircle, PlusSquare, CalendarDays } from 'lucide-react';

const stats = [
    { label: 'Appointments Today', value: '34', icon: <ClipboardList size={24} />, color: '#dbeafe', textColor: '#1e40af' },
    { label: 'Pending', value: '8', icon: <Clock size={24} />, color: '#fef9c3', textColor: '#854d0e' },
    { label: 'Confirmed', value: '21', icon: <CheckCircle size={24} />, color: '#dcfce7', textColor: '#166534' },
    { label: 'Cancelled', value: '5', icon: <XCircle size={24} />, color: '#fee2e2', textColor: '#991b1b' },
];

export default function ReceptionistDashboard() {
    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>Receptionist Dashboard</h1>
                <p>Manage appointments and patient bookings</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
                {stats.map((s) => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color, color: s.textColor }}>{s.icon}</div>
                        <div>
                            <div className="stat-label">{s.label}</div>
                            <div className="stat-value">{s.value}</div>
                        </div>
                    </div>
                ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <a href="/receptionist/book" className="card" style={{ textDecoration: 'none', cursor: 'pointer', transition: 'box-shadow .2s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                    <div style={{ marginBottom: 12 }}><PlusSquare size={36} color="#002845" /></div>
                    <h3 style={{ fontWeight: 700 }}>Book Appointment</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>Book for a patient with a doctor</p>
                </a>
                <a href="/receptionist/manage" className="card" style={{ textDecoration: 'none', cursor: 'pointer', transition: 'box-shadow .2s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>
                    <div style={{ marginBottom: 12 }}><CalendarDays size={36} color="#002845" /></div>
                    <h3 style={{ fontWeight: 700 }}>Manage Appointments</h3>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>Confirm, cancel, or reschedule</p>
                </a>
            </div>
        </div>
    );
}
