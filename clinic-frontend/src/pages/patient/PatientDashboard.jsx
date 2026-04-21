import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, User as UserIcon } from 'lucide-react';
import api from '../../services/api';

export default function PatientDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/users/doctors')
            .then(res => setDoctors(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="fade-in">
            {/* Header matches Image 1 */}
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                    <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a' }}>Patient Portal</h1>
                    <p style={{ fontSize: 16, color: '#64748b' }}>Welcome back, {user?.firstName}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '10px 20px', borderRadius: 999, boxShadow: 'var(--shadow-sm)' }}>
                    <span style={{ fontSize: 13, background: '#e0f2fe', color: '#0ea5e9', padding: '4px 10px', borderRadius: 999, fontWeight: 700 }}>ID: PAT00{user?.id || 1}</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>Active Account</span>
                </div>
            </div>

            {/* Doctor Slots matches Image 1 */}
            <div style={{ marginTop: 24, marginBottom: 8 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>Available Clinical Slots</h2>
                <p style={{ color: '#64748b', fontSize: 15 }}>Select a doctor and book your consultation in real-time.</p>
            </div>

            {loading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 40 }}><div className="spinner spinner-sm" /> Loading availability...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24, marginTop: 24 }}>
                    {doctors.slice(0, 3).map((doc, idx) => (
                        <div key={doc.uuid} className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                            {/* Doctor Icon */}
                            <div style={{ position: 'absolute', top: 24, right: 24, background: '#e0f2fe', width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <UserIcon size={20} color="#0ea5e9" />
                            </div>

                            <h3 style={{ color: '#0ea5e9', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Dr. {doc.firstName} {doc.lastName || ''}</h3>
                            <span style={{ background: '#e0f2fe', color: '#0ea5e9', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, alignSelf: 'flex-start', marginBottom: 24 }}>
                                {(doc.specialization || 'GENERAL PHYSICIAN').toUpperCase()}
                            </span>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#64748b', fontSize: 15 }}>
                                    <Calendar size={18} /> 2026-04-{String(10 + idx * 5).padStart(2, '0')}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#64748b', fontSize: 15 }}>
                                    <Clock size={18} /> 10:00 AM
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#64748b', fontSize: 15 }}>
                                    <MapPin size={18} color="#ef4444" /> Room 10{idx + 1}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '12px 16px', borderRadius: 16, marginTop: 'auto' }}>
                                <div style={{ fontSize: 18, color: '#0ea5e9', fontWeight: 700, lineHeight: 1.2 }}>
                                    {10 - idx * 2} <br/><span style={{ fontSize: 12, fontWeight: 500, color: '#64748b' }}>Slots Left</span>
                                </div>
                                <button className="btn btn-primary" onClick={() => navigate('/patient/book')} style={{ padding: '10px 24px' }}>
                                    Book Now
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
