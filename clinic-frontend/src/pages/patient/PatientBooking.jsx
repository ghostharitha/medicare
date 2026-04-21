import { useState, useEffect } from 'react';
import { useAvailableSlots } from '../../hooks/useAvailableSlots';
import { appointmentService } from '../../services/appointmentService';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, Inbox } from 'lucide-react';
import styles from './PatientBooking.module.css';

export default function PatientBooking() {
    const [step, setStep] = useState(1); // 1=select, 2=confirm
    const [form, setForm] = useState({ doctorId: '', date: '', slotId: '', slotTime: '', complaint: '' });
    const [loading, setLoading] = useState(false);
    const [booked, setBooked] = useState(false);
    const [doctors, setDoctors] = useState([]);
    const [doctorsLoading, setDoctorsLoading] = useState(true);
    const [isReschedule, setIsReschedule] = useState(false);
    const [originalAppointment, setOriginalAppointment] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const today = new Date().toISOString().split('T')[0];
    const { slots, isLoading: slotsLoading } = useAvailableSlots(form.doctorId, form.date);

    const selectedDoctor = doctors.find((d) => String(d.uuid) === String(form.doctorId));

    // Filter doctors based on search query
    const filteredDoctors = doctors.filter((d) => {
        const searchLower = searchQuery.toLowerCase();
        const fullName = `${d.firstName} ${d.lastName}`.toLowerCase();
        const specialty = (d.specialization || '').toLowerCase();
        return fullName.includes(searchLower) || specialty.includes(searchLower);
    });

    const canProceed = form.doctorId && form.date && form.slotId;

    // Check if this is a reschedule operation
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const rescheduleParam = urlParams.get('reschedule');
        
        if (rescheduleParam === 'true') {
            const appointmentData = sessionStorage.getItem('rescheduleAppointment');
            if (appointmentData) {
                const appointment = JSON.parse(appointmentData);
                setIsReschedule(true);
                setOriginalAppointment(appointment);
                setForm(prev => ({
                    ...prev,
                    doctorId: appointment.doctorUuid || '',
                    complaint: appointment.notes || ''
                }));
                sessionStorage.removeItem('rescheduleAppointment');
            }
        }
    }, []);

    // Fetch real doctor list from backend on mount
    useEffect(() => {
        setDoctorsLoading(true);
        api.get('/users/doctors')
            .then(res => setDoctors(res.data))
            .catch(() => toast.error('Failed to load doctors list'))
            .finally(() => setDoctorsLoading(false));
    }, []);

    const handleBook = async () => {
        setLoading(true);
        try {
            if (isReschedule && originalAppointment) {
                // Reschedule existing appointment
                await appointmentService.rescheduleAppointment(originalAppointment.uuid, {
                    doctorUuid: form.doctorId,
                    appointmentDate: form.date,
                    startTime: form.slotTime,
                    notes: form.complaint || null,
                });
                toast.success('Appointment rescheduled successfully!');
            } else {
                // Book new appointment
                await appointmentService.bookAppointment({
                    doctorUuid: form.doctorId,
                    appointmentDate: form.date,
                    startTime: form.slotTime,
                    notes: form.complaint || null,
                });
                toast.success('Appointment booked successfully!');
            }
            setBooked(true);
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (booked) {
        return (
            <div className="fade-in" style={{ maxWidth: 500, margin: '60px auto', textAlign: 'center' }}>
                <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center' }}><CheckCircle size={72} color="#10b981" /></div>
                <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
                    {isReschedule ? 'Appointment Rescheduled!' : 'Appointment Booked!'}
                </h2>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>
                    Your appointment with <strong>{selectedDoctor?.firstName} {selectedDoctor?.lastName}</strong> on <strong>{form.date}</strong> at{' '}
                    <strong>{form.slotTime}</strong> has been {isReschedule ? 'rescheduled' : 'received'} and is pending confirmation.
                </p>
                <button className="btn btn-outline" onClick={() => { setForm({ doctorId: '', date: '', slotId: '', slotTime: '', complaint: '' }); setStep(1); setBooked(false); setIsReschedule(false); setOriginalAppointment(null); }}>
                    Book Another
                </button>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>{isReschedule ? 'Reschedule Appointment' : 'Book an Appointment'}</h1>
                <p>{isReschedule ? 'Select a new date and time for your appointment' : 'Select a doctor, date, and available time slot'}</p>
            </div>

            {isReschedule && originalAppointment && (
                <div className="card" style={{ marginBottom: 20, background: 'var(--color-warning-light)', border: '1px solid var(--color-warning)' }}>
                    <p style={{ margin: 0, fontSize: 14 }}>
                        <strong>Original Appointment:</strong> {originalAppointment.doctorName} on {originalAppointment.appointmentDate} at {originalAppointment.startTime?.substring(0, 5)}
                    </p>
                </div>
            )}

            <div className={styles.card}>
                {/* ── Step 1: Doctor + Date + Slot ─────── */}
                {step === 1 && (
                    <div>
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
                                    onChange={(e) => setForm((p) => ({ ...p, doctorId: e.target.value, slotId: '', slotTime: '' }))}
                                >
                                    <option value="">— Choose a specialist —</option>
                                    {filteredDoctors.map((d) => (
                                        <option key={d.uuid} value={d.uuid}>
                                            Dr. {d.firstName} {d.lastName}{d.specialization ? ` · ${d.specialization}` : ''}
                                        </option>
                                    ))}
                                </select>
                            )}
                            {searchQuery && filteredDoctors.length === 0 && (
                                <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 8 }}>
                                    No doctors found matching "{searchQuery}"
                                </p>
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
                                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value, slotId: '', slotTime: '' }))}
                            />
                        </div>

                        {/* Time Slot Grid */}
                        {form.doctorId && form.date && (
                            <div>
                                <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>
                                    Available Slots
                                </label>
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
                                        {slots.map((slot) => (
                                            <button
                                                key={slot.id}
                                                disabled={!slot.isAvailable}
                                                aria-label={`${slot.startTime}, ${slot.isAvailable ? 'available' : 'booked'}`}
                                                className={`${styles.slot} ${!slot.isAvailable ? styles.slotBooked : form.slotId === slot.id ? styles.slotSelected : styles.slotFree}`}
                                                onClick={() => slot.isAvailable && setForm((p) => ({ ...p, slotId: slot.id, slotTime: slot.startTime }))}
                                            >
                                                {slot.startTime}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                className="btn btn-primary"
                                disabled={!canProceed}
                                onClick={() => setStep(2)}
                            >
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Step 2: Review & Confirm ───────── */}
                {step === 2 && (
                    <div className="fade-in">
                        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Review &amp; Confirm</h3>

                        <div className={styles.summaryCard}>
                            <div className={styles.summaryRow}><span>Doctor</span>    <strong>Dr. {selectedDoctor?.firstName} {selectedDoctor?.lastName}</strong></div>
                            <div className={styles.summaryRow}><span>Specialty</span> <strong>{selectedDoctor?.specialization || 'N/A'}</strong></div>
                            <div className={styles.summaryRow}><span>Date</span>      <strong>{form.date}</strong></div>
                            <div className={styles.summaryRow}><span>Time</span>      <strong>{form.slotTime}</strong></div>
                            <div className={styles.summaryRow} style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12, marginTop: 12 }}>
                                <span>Appointment Fee</span>
                                <strong style={{ fontSize: 16, color: 'var(--color-primary)' }}>Rs. 2,500.00</strong>
                            </div>
                        </div>

                        <div className="form-group" style={{ marginTop: 20 }}>
                            <label className="form-label" htmlFor="complaint">Chief Complaint (optional)</label>
                            <textarea
                                id="complaint"
                                className="form-control"
                                rows={3}
                                placeholder="Briefly describe your symptoms or reason for visit…"
                                value={form.complaint}
                                onChange={(e) => setForm((p) => ({ ...p, complaint: e.target.value }))}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'flex-end' }}>
                            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
                            <button className="btn btn-primary" onClick={handleBook} disabled={loading}>
                                {loading ? <><div className="spinner spinner-sm" /> {isReschedule ? 'Rescheduling…' : 'Booking…'}</> : `✓ Confirm ${isReschedule ? 'Reschedule' : 'Booking'}`}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
