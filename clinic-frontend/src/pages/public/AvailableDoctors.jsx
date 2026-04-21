import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, Calendar, Clock, Search } from 'lucide-react';
import logo from '../../assets/logo.png';
import Footer from '../../components/layout/Footer';
import api from '../../services/api';

/** Generates a colored avatar with initials when no photo is available */
function AvatarInitials({ name }) {
    const initials = name
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0].toUpperCase())
        .slice(0, 2)
        .join('');
    const colors = ['#2563eb', '#7c3aed', '#0891b2', '#059669', '#d97706', '#dc2626'];
    const color = colors[name.charCodeAt(0) % colors.length];
    return (
        <div style={{
            width: 80, height: 80, borderRadius: '50%', backgroundColor: color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 26, fontWeight: 800,
            border: '3px solid #e2e8f0', flexShrink: 0,
        }}>
            {initials}
        </div>
    );
}

export default function AvailableDoctors() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [specFilter, setSpecFilter] = useState('');
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/doctors')
            .then((res) => setDoctors(res.data))
            .catch(() => setDoctors([]))
            .finally(() => setLoading(false));
    }, []);

    // Build unique specialization list from real data
    const specializations = [...new Set(doctors.map((d) => d.specialization).filter(Boolean))].sort();

    const filteredDoctors = doctors.filter((d) => {
        const fullName = `Dr. ${d.firstName} ${d.lastName}`.toLowerCase();
        const matchesName = fullName.includes(searchTerm.toLowerCase());
        const matchesSpec = specFilter ? d.specialization === specFilter : true;
        return matchesName && matchesSpec;
    });

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}>
            {/* â”€â”€ Main Nav Bar â”€â”€ */}
            <header style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 48px', backgroundColor: 'white',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                position: 'sticky', top: 0, zIndex: 50
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => navigate('/')}>
                        <img src={logo} alt="Smart Clinic Logo" style={{ height: '48px', objectFit: 'contain' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '24px', fontSize: '14px', fontWeight: 600, color: '#334155' }}>
                        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>Home</span>
                        <span style={{ cursor: 'pointer', color: '#002845' }}>Available Doctors</span>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <Link to="/login" style={{
                        backgroundColor: '#8796c9', color: 'white', padding: '10px 24px',
                        borderRadius: '100px', fontWeight: 700, fontSize: '13px',
                        display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none',
                        transition: 'background-color 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#6d7eb8'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#8796c9'}>
                        <Stethoscope size={16} /> DOCTOR APPOINTMENTS
                    </Link>
                </div>
            </header>

            {/* â”€â”€ Main Content â”€â”€ */}
            <main style={{ flex: 1, padding: '48px 24px' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '32px' }}>
                        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--color-text)' }}>Available Doctors</h1>
                        <p style={{ color: 'var(--color-text-muted)', marginTop: '8px' }}>Find the right specialist for your needs and book an appointment today.</p>
                    </div>

                    {/* Filters */}
                    <div className="card" style={{ padding: '24px', marginBottom: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <div style={{ position: 'relative', flex: '1 1 300px' }}>
                            <Search size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--color-primary)' }} />
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search doctor by name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ paddingLeft: '44px', width: '100%' }}
                            />
                        </div>
                        <select
                            className="form-control"
                            style={{ flex: '0 1 250px' }}
                            value={specFilter}
                            onChange={(e) => setSpecFilter(e.target.value)}
                        >
                            <option value="">All Specializations</option>
                            {specializations.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>

                    {/* Doctor Grid */}
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '64px', color: 'var(--color-text-muted)' }}>
                            <div className="spinner" style={{ margin: '0 auto 16px' }} />
                            <p>Loading doctorsâ€¦</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                            {filteredDoctors.length > 0 ? (
                                filteredDoctors.map((doc) => (
                                    <div key={doc.uuid} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                                            <AvatarInitials name={`${doc.firstName} ${doc.lastName}`} />
                                            <div>
                                                <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>
                                                    Dr. {doc.firstName} {doc.lastName}
                                                </h3>
                                                <p style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '14px', margin: '4px 0 0 0' }}>
                                                    {doc.specialization || 'General Physician'}
                                                </p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--color-text-muted)', fontSize: '14px', flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Calendar size={16} /> Book an appointment online
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Clock size={16} /> Slots available â€” select a date to see
                                            </div>
                                        </div>
                                        <button
                                            className="btn btn-primary"
                                            style={{ width: '100%', marginTop: '20px', justifyContent: 'center' }}
                                            onClick={() => navigate('/login')}
                                        >
                                            Book Appointment
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', color: 'var(--color-text-muted)' }}>
                                    <Stethoscope size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                                    <h3>No doctors found matching your criteria.</h3>
                                    <button className="btn btn-outline" style={{ marginTop: '16px' }} onClick={() => { setSearchTerm(''); setSpecFilter(''); }}>Clear Filters</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
