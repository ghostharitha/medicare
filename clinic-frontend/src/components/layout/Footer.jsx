import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Youtube, Phone, Mail, MapPin } from 'lucide-react';
import logo from '../../assets/logo.png';

export default function Footer() {
    return (
        <footer style={{
            backgroundColor: '#002845',
            color: '#f8fafc',
            padding: '60px 48px 20px',
            fontFamily: 'Inter, system-ui, sans-serif'
        }}>
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '40px',
                marginBottom: '40px'
            }}>
                {/* Column 1: Branding and About */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                        <div style={{ background: 'white', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 'fit-content' }}>
                            <img src={logo} alt="Smart Clinic Logo" style={{ width: '100%', maxWidth: '120px', height: 'auto', objectFit: 'contain' }} />
                        </div>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'white', letterSpacing: '0.5px' }}>
                            SMART CLINIC CENTER
                        </h3>
                    </div>
                    <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
                        Advanced medical expertise, modern technology, and compassionate service across Sri Lanka.
                    </p>
                    {/* Social Icons */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                        {[Facebook, Instagram, Linkedin, Youtube].map((Icon, idx) => (
                            <a key={idx} href="#" style={{
                                width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                                transition: 'background-color 0.2s'
                            }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}>
                                <Icon size={16} />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Column 2: Quick Links */}
                <div>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>Quick Links</h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {['About Us', 'International Patients', 'Emergency Treatment', 'Doctor Channeling', 'Contact Us'].map((link) => (
                            <li key={link}>
                                <a href="#" style={{ color: '#cbd5e1', fontSize: '14px', textDecoration: 'none', transition: 'color 0.2s' }}
                                    onMouseOver={(e) => e.currentTarget.style.color = 'white'}
                                    onMouseOut={(e) => e.currentTarget.style.color = '#cbd5e1'}>
                                    {link}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Column 3: Contact */}
                <div>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '20px' }}>Contact</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: '#cbd5e1', fontSize: '14px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <MapPin size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                            <span>23, Deshamanya H. K. Dharmadasa Mawatha, Colombo 2, Sri Lanka</span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <Phone size={18} style={{ flexShrink: 0 }} />
                            <span>+94 115 777 777</span>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <Mail size={18} style={{ flexShrink: 0 }} />
                            <span>contact@smartclinic.lk</span>
                        </div>
                        <div style={{ marginTop: '8px', fontWeight: 600, color: '#bae6fd' }}>
                            Emergency help available 24/7.
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Copyright Strip */}
            <div style={{
                borderTop: '1px solid rgba(255,255,255,0.1)',
                paddingTop: '20px',
                display: 'flex',
                justifyContent: 'center',
                color: '#94a3b8',
                fontSize: '13px'
            }}>
                © {new Date().getFullYear()} Smart Clinic Center. All rights reserved.
            </div>
        </footer>
    );
}
