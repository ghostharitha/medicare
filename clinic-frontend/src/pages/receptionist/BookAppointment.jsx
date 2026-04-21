import { useState, useEffect } from 'react';
import { useAvailableSlots } from '../../hooks/useAvailableSlots';
import { appointmentService } from '../../services/appointmentService';
import { userService } from '../../services/userService';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, Inbox, Search, User } from 'lucide-react';
import styles from '../patient/PatientBooking.module.css';

export default function BookAppointment() {
    const [step, setStep] = useState(1); // 1=patient, 2=schedule, 3=confirm
    const [form, setForm] = useState({ patientUuid: '', doctorId: '', date: '', slotId: '', slotTime: '', complaint: '' });
    const [loading, setLoading] = useState(false);
    const [booked, setBooked] = useState(false);

    // Patient list
    const [patients, setPatients] = useState([]);
    const [patientsLoading, setPatientsLoading] = useState(true);
    const [patientSearch, setPatientSearch] = useState('');

    // Doctor list
    const [doctors, setDoctors] = useState([]);
    const [doctorsLoading, setDoctorsLoading] = useState(true);

    const today = new Date().toISOString().split('T')[0];
    const { slots, isLoading: slotsLoading } = useAvailableSlots(form.doctorId, form.date);

    const selectedPatient = patients.find(p => p.uuid === form.patientUuid);
    const selectedDoctor = doctors.find(d => String(d.uuid) === String(form.doctorId));

    const filteredPatients = patients.filter(p => {
        const q = patientSearch.toLowerCase();
        return `${p.firstName} ${p.lastName} ${p.email} ${p.phone || ''}`.toLowerCase().includes(q);
    });

    useEffect(() => {
        setPatientsLoading(true);
        userService.getAllPatients()
            .then(res => setPatients(res.data))
            .catch(() => toast.error('Failed to load patients'))
            .finally(() => setPatientsLoading(false));
    }, []);

    useEffect(() => {
        setDoctorsLoading(true);
        api.get('/users/doctors')
            .then(res => setDoctors(res.data))
            .catch(() => toast.error('Failed to load doctors'))
            .finally(() => setDoctorsLoading(false));
    }, []);

    const handleBook = async () => {
        setLoading(true);
        try {
            await appointmentService.bookForPatient({
                patientUuid: form.patientUuid,
                doctorUuid: form.doctorId,
                appointmentDate: form.date,
                startTime: form.slotTime,
                notes: form.complaint || null,
            });
            setBooked(true);
            toast.success('Appointment booked successfully!');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setForm({ patientUuid: '', doctorId: '', date: '', slotId: '', slotTime: '', complaint: '' });
        setPatientSearch('');
        setStep(1);
        setBooked(false);
    };

    if (booked) {
        return (
            <div className="fade-in" style={{ maxWidth: 520, margin: '60px auto', textAlign: 'center' }}>
                <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}>
                    <CheckCircle size={72} color="#10b981" />
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Appointment Booked!</h2>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>
                    Appointment for <strong>{selectedPatient?.firstName} {selectedPatient?.lastName}</strong> with{' '}
                    <strong>Dr. {selectedDoctor?.firstName} {selectedDoctor?.lastName}</strong> on{' '}
                    <strong>{form.date}</strong> at <strong>{form.slotTime}</strong> has been created and is pending confirmation.
                </p>
                <button className="btn btn-outline" onClick={resetForm}>Book Another</button>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>Book Appointment</h1>
                <p>Book an appointment for a patient</p>
            </div>

            {/* Step indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
                {['Select Patient', 'Schedule', 'Confirm'].map((label, i) => {
                    const s = i + 1;
                    const active = step === s;
                    const done = step > s;
                    return (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                                width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center',
                                justifyContent: 'center', fontSize: 13, fontWeight: 700,
                                background: done ? '#10b981' : active ? 'var(--color-primary)' : '#e2e8f0',
                                color: done || active ? '#fff' : '#94a3b8',
                            }}>{done ? '✓' : s}</div>
                            <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, color: active ? 'var(--color-text)' : 'var(--color-text-muted)' }}>{label}</span>
                            {i < 2 && <div style={{ width: 32, height: 2, background: done ? '#10b981' : '#e2e8f0', borderRadius: 2 }} />}
                        </div>
                    );
                })}
            </div>

            <div className={styles.card}>
                {/* ── Step 1: Select Patient ─────────── */}
                {step === 1 && (
                    <div>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Select Patient</h3>

                        {/* Search */}
                        <div style={{ position: 'relative', marginBottom: 16 }}>
                            <Search size={16} style={{ position: 'absolute', left: 12, top: 11, color: 'var(--color-text-muted)' }} />
                            <input
                                className="form-control"
                                style={{ paddingLeft: 36 }}
                                placeholder="Search by name, email, or phone…"
                                value={patientSearch}
                                onChange={e => setPatientSearch(e.target.value)}
                            />
                        </div>

                        {patientsLoading ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '16px 0' }}>
                                <div className="spinner spinner-sm" /><span>Loading patients…</span>
                            </div>
                        ) : filteredPatients.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon"><Inbox size={44} color="#94a3b8" /></div>
                                <p>No patients found.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 340, overflowY: 'auto' }}>
                                {filteredPatients.map(p => (
                                    <div
                                        key={p.uuid}
                                        onClick={() => setForm(f => ({ ...f, patientUuid: p.uuid }))}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                                            borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                                            border: `1.5px solid ${form.patientUuid === p.uuid ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                            background: form.patientUuid === p.uuid ? 'var(--color-primary-light)' : 'var(--color-surface)',
                                            transition: 'all 0.15s',
                                        }}
                                    >
                                        <div style={{
                                            width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center',
                                            justifyContent: 'center', fontWeight: 700, fontSize: 14,
                                            background: form.patientUuid === p.uuid ? 'var(--color-primary)' : '#e2e8f0',
                                            color: form.patientUuid === p.uuid ? '#fff' : '#475569',
                                            flexShrink: 0,
                                        }}>
                                            {p.firstName?.[0]}{p.lastName?.[0]}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: 14 }}>{p.firstName} {p.lastName}</div>
                                            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{p.email}{p.phone ? ` · ${p.phone}` : ''}</div>
                                        </div>
                                        {form.patientUuid === p.uuid && (
                                            <div style={{ marginLeft: 'auto', color: 'var(--color-primary)' }}><CheckCircle size={18} /></div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="btn btn-primary" disabled={!form.patientUuid} onClick={() => setStep(2)}>
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Step 2: Doctor + Date + Slot ───── */}
                {step === 2 && (
                    <div>
                        {/* Selected patient badge */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-sm)', marginBottom: 20 }}>
                            <User size={16} color="var(--color-primary)" />
                            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-primary)' }}>
                                Patient: {selectedPatient?.firstName} {selectedPatient?.lastName}
                            </span>
                            <button className="btn btn-ghost" style={{ marginLeft: 'auto', padding: '2px 8px', fontSize: 12 }} onClick={() => setStep(1)}>
                                Change
                            </button>
                        </div>

                        {/* Doctor Selector */}
                        <div className="form-group" style={{ marginBottom: 20 }}>
                            <label className="form-label" htmlFor="doctor">Select Doctor <span className="required">*</span></label>
                            {doctorsLoading ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}>
                                    <div className="spinner spinner-sm" /><span>Loading doctors…</span>
                                </div>
                            ) : (
                                <select
                                    id="doctor"
                                    className="form-control"
                                    value={form.doctorId}
                                    onChange={e => setForm(f => ({ ...f, doctorId: e.target.value, slotId: '', slotTime: '' }))}
                                >
                                    <option value="">— Choose a specialist —</option>
                                    {doctors.map(d => (
                                        <option key={d.uuid} value={d.uuid}>
                                            Dr. {d.firstName} {d.lastName}{d.specialization ? ` · ${d.specialization}` : ''}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {/* Date Picker */}
                        <div className="form-group" style={{ marginBottom: 24 }}>
                            <label className="form-label" htmlFor="date">Select Date <span className="required">*</span></label>
                            <input
                                id="date" type="date"
                                className="form-control"
                                min={today}
                                value={form.date}
                                onChange={e => setForm(f => ({ ...f, date: e.target.value, slotId: '', slotTime: '' }))}
                            />
                        </div>

                        {/* Time Slot Grid */}
                        {form.doctorId && form.date && (
                            <div>
                                <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>Available Slots</label>
                                {slotsLoading ? (
                                    <div className={styles.slotLoadingRow}>
                                        <div className="spinner spinner-sm" /><span>Loading slots…</span>
                                    </div>
                                ) : slots.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon"><Inbox size={48} color="#94a3b8" /></div>
                                        <p>No available slots for this date.</p>
                                    </div>
                                ) : (
                                    <div className={styles.slotGrid}>
                                        {slots.map(slot => (
                                            <button
                                                key={slot.id}
                                                disabled={!slot.isAvailable}
                                                className={`${styles.slot} ${!slot.isAvailable ? styles.slotBooked : form.slotId === slot.id ? styles.slotSelected : styles.slotFree}`}
                                                onClick={() => slot.isAvailable && setForm(f => ({ ...f, slotId: slot.id, slotTime: slot.startTime }))}
                                            >
                                                {slot.startTime}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div style={{ marginTop: 28, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                            <button
                                className="btn btn-primary"
                                disabled={!form.doctorId || !form.date || !form.slotId}
                                onClick={() => setStep(3)}
                            >
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Step 3: Review & Confirm ─────── */}
                {step === 3 && (
                    <div className="fade-in">
                        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Review &amp; Confirm</h3>

                        <div className={styles.summaryCard}>
                            <div className={styles.summaryRow}><span>Patient</span>   <strong>{selectedPatient?.firstName} {selectedPatient?.lastName}</strong></div>
                            <div className={styles.summaryRow}><span>Doctor</span>    <strong>Dr. {selectedDoctor?.firstName} {selectedDoctor?.lastName}</strong></div>
                            <div className={styles.summaryRow}><span>Specialty</span> <strong>{selectedDoctor?.specialization || 'N/A'}</strong></div>
                            <div className={styles.summaryRow}><span>Date</span>      <strong>{form.date}</strong></div>
                            <div className={styles.summaryRow}><span>Time</span>      <strong>{form.slotTime}</strong></div>
                        </div>

                        <div className="form-group" style={{ marginTop: 20 }}>
                            <label className="form-label" htmlFor="complaint">Notes (optional)</label>
                            <textarea
                                id="complaint"
                                className="form-control"
                                rows={3}
                                placeholder="Reason for visit or notes…"
                                value={form.complaint}
                                onChange={e => setForm(f => ({ ...f, complaint: e.target.value }))}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
                            <button className="btn btn-primary" onClick={handleBook} disabled={loading}>
                                {loading ? <><div className="spinner spinner-sm" /> Booking…</> : '✓ Confirm Booking'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
