import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { User, Building, Stethoscope, Calendar, Search, Star, MessageSquare, X } from 'lucide-react';
import toast from 'react-hot-toast';
import logo from '../assets/logo.png';
import heroImg from '../assets/homepage_hero.png';
import Footer from '../components/layout/Footer';
import ServicesDropdown from '../components/layout/ServicesDropdown';

export default function HomePage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Feedback State
    const [feedbacks, setFeedbacks] = useState([
        { id: 1, name: "Sarah Jenkins", rating: 5, comment: "Excellent service! The doctors are very professional and the booking process is seamless.", date: "2026-02-15" },
        { id: 2, name: "Michael Chen", rating: 4, comment: "Great facility. Did not have to wait long. Highly recommend.", date: "2026-03-01" },
        { id: 3, name: "Emily R.", rating: 5, comment: "I found the best pediatrician for my kids here. The clinic staff is super friendly.", date: "2026-03-10" }
    ]);
    const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
    const [feedbackForm, setFeedbackForm] = useState({ name: '', rating: 0, comment: '' });
    const [hoveredRating, setHoveredRating] = useState(0);

    const handleFeedbackSubmit = (e) => {
        e.preventDefault();
        if (feedbackForm.rating === 0) {
            toast.error("Please select a rating.");
            return;
        }
        if (!feedbackForm.name.trim()) {
            toast.error("Please enter your name.");
            return;
        }
        const newFeedback = {
            id: Date.now(),
            name: feedbackForm.name,
            rating: feedbackForm.rating,
            comment: feedbackForm.comment,
            date: new Date().toISOString().split('T')[0]
        };
        setFeedbacks([newFeedback, ...feedbacks]);
        setIsFeedbackModalOpen(false);
        setFeedbackForm({ name: '', rating: 0, comment: '' });
        toast.success("Thank you for your feedback!");
    };

    // If the user happens to navigate to '/' while logged in, gracefully send them to their dashboard
    if (user) {
        const ROLE_HOME = {
            ADMIN: '/admin', DOCTOR: '/doctor', RECEPTIONIST: '/receptionist',
            PHARMACIST: '/pharmacist', PATIENT: '/patient',
        };
        return <Navigate to={ROLE_HOME[user.role] || '/patient'} replace />;
    }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}>
            {/* ── Main Nav Bar ── */}
            <header style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 48px', backgroundColor: 'white',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                position: 'sticky', top: 0, zIndex: 50
            }}>
                {/* Logo & Navigation Links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
                    <div 
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} 
                        onClick={() => navigate('/')}
                        title="Go to Home"
                    >
                        <img src={logo} alt="Smart Clinic Logo" style={{ height: '48px', objectFit: 'contain' }} />
                    </div>

                    {/* Navigation Links (Ordered next to logo) */}
                    <div style={{ display: 'flex', gap: '24px', fontSize: '14px', fontWeight: 600, color: '#334155', alignItems: 'center' }}>
                        <span style={{ cursor: 'pointer', color: '#002845', padding: '8px 12px', transition: 'background-color 0.2s', borderRadius: '6px' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Home</span>
                        <ServicesDropdown />
                        <span style={{ cursor: 'pointer', padding: '8px 12px', transition: 'background-color 0.2s', borderRadius: '6px' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                            onClick={() => navigate('/doctors')}>
                            Available Doctors
                        </span>
                        <span style={{ cursor: 'pointer', padding: '8px 12px', transition: 'background-color 0.2s', borderRadius: '6px' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'} onClick={() => document.getElementById('feedback-section')?.scrollIntoView({ behavior: 'smooth' })}>
                            Feedback & Ratings
                        </span>
                        <span style={{ cursor: 'pointer', padding: '8px 12px', transition: 'background-color 0.2s', borderRadius: '6px' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>Careers ▾</span>
                    </div>
                </div>

                {/* Right Side: CTA Button */}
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

            {/* ── Hero Section ── */}
            <main style={{
                flex: 1, padding: '40px 48px 120px', position: 'relative', overflowX: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', top: '-10%', right: '-10%',
                    width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, transparent 60%)',
                    zIndex: 0, pointerEvents: 'none'
                }} />

                <div className="fade-in" style={{
                    position: 'relative', zIndex: 1, maxWidth: '1200px', display: 'flex', gap: '48px', alignItems: 'center', flexWrap: 'wrap', width: '100%'
                }}>

                    {/* Left: Headline & Search Form */}
                    <div style={{ flex: '1 1 500px', display: 'flex', flexDirection: 'column' }}>
                        <h1 style={{ fontSize: '48px', fontWeight: 800, marginBottom: '16px', color: 'var(--color-text)', lineHeight: 1.1 }}>
                            Find a Doctor. <br />
                            <span style={{ color: 'var(--color-primary)' }}>Book an Appointment.</span><br />
                            Pay easy.
                        </h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '18px', marginBottom: '32px', maxWidth: '450px' }}>
                            Experience seamless healthcare with our directory of top medical professionals. No account needed to explore.
                        </p>

                        <div className="card" style={{ padding: '32px', boxShadow: 'var(--shadow-lg)', width: '100%' }}>
                            <form style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }}>
                                        <User size={20} />
                                    </div>
                                    <input type="text" className="form-control" placeholder="Search doctor by name..." style={{ paddingLeft: '48px' }} />
                                </div>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }}>
                                        <Building size={20} />
                                    </div>
                                    <select className="form-control" style={{ paddingLeft: '48px', appearance: 'none' }}>
                                        <option value="">Smart Clinic Center - Main Branch</option>
                                        <option value="north">Smart Clinic Center - North Branch</option>
                                    </select>
                                </div>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }}>
                                        <Stethoscope size={20} />
                                    </div>
                                    <select className="form-control" style={{ paddingLeft: '48px', appearance: 'none' }}>
                                        <option value="">Any Specialization</option>
                                        <option value="cardio">Cardiologist</option>
                                        <option value="derma">Dermatologist</option>
                                        <option value="neuro">Neurologist</option>
                                        <option value="pedia">Pediatrician</option>
                                        <option value="general">General Physician</option>
                                    </select>
                                </div>
                                <div className="form-group" style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }}>
                                        <Calendar size={20} />
                                    </div>
                                    <input type="date" className="form-control" style={{ paddingLeft: '48px' }} />
                                </div>
                                <button type="button" className="btn btn-primary" style={{ width: '100%', padding: '16px', fontSize: '16px', marginTop: '8px', borderRadius: 'var(--radius-sm)', justifyContent: 'center' }} onClick={() => navigate('/doctors')}>
                                    <Search size={20} /> Search Available Doctors
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right: Hero Image */}
                    <div style={{ flex: '1 1 500px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <img
                            src={heroImg}
                            alt="Modern Medical Clinic"
                            style={{
                                width: '100%',
                                maxWidth: '600px',
                                borderRadius: '24px',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                                objectFit: 'cover'
                            }}
                        />
                    </div>

                </div>
            </main>

            {/* ── Feedback Section ── */}
            <section id="feedback-section" style={{ padding: '80px 48px', backgroundColor: '#f8fafc', width: '100%', display: 'flex', justifyContent: 'center' }}>
                <div style={{ maxWidth: '1200px', width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
                        <div>
                            <h2 style={{ fontSize: '36px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>Patient Feedback & Ratings</h2>
                            <p style={{ color: '#64748b', fontSize: '18px', margin: 0 }}>See what our patients say about their experiences.</p>
                        </div>
                        <button onClick={() => setIsFeedbackModalOpen(true)} className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: '8px', fontSize: '16px' }}>
                            <MessageSquare size={18} /> Leave a Review
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                        {feedbacks.map((fb) => (
                            <div key={fb.id} className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h4 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#1e293b' }}>{fb.name}</h4>
                                    <span style={{ fontSize: '14px', color: '#94a3b8' }}>{fb.date}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <Star key={star} size={16} fill={star <= fb.rating ? '#eab308' : 'none'} color={star <= fb.rating ? '#eab308' : '#cbd5e1'} />
                                    ))}
                                </div>
                                <p style={{ color: '#475569', fontSize: '15px', lineHeight: 1.5, margin: 0 }}>
                                    "{fb.comment}"
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />

            {/* ── Feedback Modal ── */}
            {isFeedbackModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
                }}>
                    <div className="card fade-in" style={{ padding: '32px', width: '100%', maxWidth: '500px', backgroundColor: 'white', position: 'relative', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <button onClick={() => setIsFeedbackModalOpen(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                            <X size={24} />
                        </button>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 700, color: '#0f172a' }}>Submit Your Feedback</h3>
                        <p style={{ color: '#64748b', margin: '0 0 24px 0' }}>We value your insights. Help us improve our services.</p>
                        
                        <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label className="form-label" style={{ fontWeight: 600 }}>Your Name</label>
                                <input type="text" className="form-control" placeholder="John Doe" value={feedbackForm.name} onChange={e => setFeedbackForm({...feedbackForm, name: e.target.value})} required style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px' }} />
                            </div>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label className="form-label" style={{ marginBottom: 0, fontWeight: 600 }}>Rating</label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            style={{
                                                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                                                color: (hoveredRating || feedbackForm.rating) >= star ? '#eab308' : '#e2e8f0',
                                                transition: 'color 0.2s'
                                            }}
                                            onMouseEnter={() => setHoveredRating(star)}
                                            onMouseLeave={() => setHoveredRating(0)}
                                            onClick={() => setFeedbackForm({ ...feedbackForm, rating: star })}
                                        >
                                            <Star size={32} fill={(hoveredRating || feedbackForm.rating) >= star ? '#eab308' : 'none'} strokeWidth={1.5} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label className="form-label" style={{ fontWeight: 600 }}>Comments (Optional)</label>
                                <textarea className="form-control" rows="4" placeholder="How was your experience?" value={feedbackForm.comment} onChange={e => setFeedbackForm({...feedbackForm, comment: e.target.value})} style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', resize: 'vertical' }}></textarea>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{ marginTop: '8px', justifyContent: 'center', padding: '12px', borderRadius: '8px', fontSize: '16px', fontWeight: 600 }}>
                                Submit Feedback
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
