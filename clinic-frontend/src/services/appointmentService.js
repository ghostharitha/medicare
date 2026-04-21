import api from './api';

export const appointmentService = {
    // Slots
    getAvailableSlots: async (doctorId, date) => {
        const response = await api.get('/appointments/slots', { params: { doctorId, date } });
        // Map List<LocalTime> to [{ id, startTime, isAvailable }] expected by frontend
        const slots = response.data.map((time, index) => {
            const timeStr = Array.isArray(time) 
                ? `${time[0].toString().padStart(2, '0')}:${time[1].toString().padStart(2, '0')}`
                : time.substring(0, 5);
            return {
                id: `slot_${index}`,
                startTime: timeStr,
                isAvailable: true
            };
        });
        return { data: slots };
    },

    // Appointments
    bookAppointment: async (data) => {
        return api.post('/appointments/book', data);
    },
    bookForPatient: async (data) => {
        return api.post('/appointments/book-for-patient', data);
    },
    getMyAppointments: () => api.get('/appointments/my'),
    getDoctorTodaySchedule: () => api.get('/appointments/doctor/today'),
    getAllAppointments: (params) => api.get('/appointments', { params }),
    getAppointment: (uuid) => api.get(`/appointments/${uuid}`),
    confirmAppointment: (uuid) => api.put(`/appointments/${uuid}/confirm`),
    cancelAppointment: (uuid, reason) =>
        api.put(`/appointments/${uuid}/cancel`, { reason }),
    rescheduleAppointment: (uuid, data) =>
        api.put(`/appointments/${uuid}/reschedule`, data),
    completeAppointment: (uuid) => api.put(`/appointments/${uuid}/complete`),
    markNoShow: (uuid) => api.put(`/appointments/${uuid}/no-show`),

    // Doctor Availability
    getDoctorAvailability: (uuid, date) =>
        api.get(`/doctors/${uuid}/availability`, { params: { date } }),
};
