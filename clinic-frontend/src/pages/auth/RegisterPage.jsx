import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import toast from 'react-hot-toast';
import styles from './AuthForms.module.css';
import logo from '../../assets/logo.png';
import { User, Mail, Lock, Phone } from 'lucide-react';

const PASS_REGEX = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
const PHONE_REGEX = /^(07)[0-9]{8}$/;

export default function RegisterPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: '',
        phone: '', password: '', confirm: '',
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const e = {};
        if (!form.firstName.trim()) e.firstName = 'First name is required';
        if (!form.lastName.trim()) e.lastName = 'Last name is required';
        if (!form.email) e.email = 'Email is required';
        if (!form.phone) {
            e.phone = 'Phone is required';
        } else if (!PHONE_REGEX.test(form.phone)) {
            e.phone = 'Enter a valid 10-digit SL number (e.g. 0712345678)';
        }
        if (!PASS_REGEX.test(form.password))
            e.password = 'Min 8 chars, uppercase, lowercase, digit, special char';
        if (form.password !== form.confirm)
            e.confirm = 'Passwords do not match';
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
        setErrors((p) => ({ ...p, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setLoading(true);
        try {
            const { firstName, lastName, email, phone, password } = form;
            await authService.register({ firstName, lastName, email, phone, password });
            toast.success('Account created! Please check your email to verify.');
            navigate('/login');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Registration failed. Try again.');
        } finally {
            setLoading(false);
        }
    };

    const field = (name, label, type = 'text', placeholder = '', Icon) => (
        <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor={name} style={{ fontSize: '12px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
                {label}
            </label>
            <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: 16, top: 14, color: '#0ea5e9' }}>
                    <Icon size={18} />
                </div>
                <input
                    id={name} name={name} type={type}
                    className={`form-control ${errors[name] ? 'error' : ''}`}
                    placeholder={placeholder}
                    value={form[name]}
                    onChange={handleChange}
                    style={{ padding: '14px 16px 14px 44px', borderRadius: '12px', border: '1px solid #f1f5f9', backgroundColor: '#fdfdfd', width: '100%', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                />
            </div>
            {errors[name] && <span className="form-error" style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors[name]}</span>}
        </div>
    );

    return (
        <div className="fade-in">
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '32px', color: '#0ea5e9', fontWeight: 800, marginBottom: '4px', letterSpacing: '-0.5px' }}>MediCare</h1>
                <p style={{ color: '#64748b', fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Join Our Smart Clinic System</p>
            </div>

            <div style={{ marginBottom: '24px' }}>
                <h2 style={{ fontSize: '24px', color: '#0f172a', fontWeight: 700, marginBottom: '4px' }}>Create Account</h2>
                <p style={{ color: '#64748b', fontSize: '14px' }}>Enter your details to get started</p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 14px' }}>
                    {field('firstName', 'First Name', 'text', 'Enter first name', User)}
                    {field('lastName', 'Last Name', 'text', 'Enter last name', User)}
                </div>
                {field('email', 'Email Address', 'email', 'your@email.com', Mail)}
                {field('password', 'Password', 'password', 'Create a strong password', Lock)}
                {field('confirm', 'Confirm Password', 'password', 'Confirm your password', Lock)}
                {field('phone', 'Contact Number', 'tel', 'e.g., 0712345678', Phone)}

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{
                        width: '100%', marginTop: '16px', backgroundColor: '#0284c7', borderColor: '#0284c7',
                        borderRadius: '12px', padding: '14px', fontSize: '16px', fontWeight: 600,
                        justifyContent: 'center', transition: 'background-color 0.2s', boxShadow: '0 4px 6px -1px rgba(2, 132, 199, 0.2)'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0369a1'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#0284c7'}
                    disabled={loading}
                >
                    {loading ? <><div className="spinner spinner-sm" style={{ marginRight: '8px' }} /> Creating account…</> : 'Register Now →'}
                </button>
            </form>

            <p className={styles.switchText} style={{ marginTop: '32px', textAlign: 'center', fontSize: '14px', color: '#64748b' }}>
                Already have an account?{' '}
                <Link to="/login" className={styles.link} style={{ color: '#0ea5e9', fontWeight: 700, textDecoration: 'underline' }}>Sign In here</Link>
            </p>
        </div>
    );
}
