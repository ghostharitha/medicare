package com.medicare.clinic.service;

import com.medicare.clinic.dto.AppointmentBookRequest;
import com.medicare.clinic.dto.AppointmentResponse;
import com.medicare.clinic.entity.*;
import com.medicare.clinic.repository.AppointmentRepository;
import com.medicare.clinic.repository.DoctorScheduleRepository;
import com.medicare.clinic.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class AppointmentService {

    private static final int SLOT_DURATION_MINUTES = 15;

    private final AppointmentRepository appointmentRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public List<LocalTime> getAvailableSlots(Long doctorId, LocalDate date) {
        DayOfWeek targetDay = date.getDayOfWeek();

        List<DoctorSchedule> schedules = scheduleRepository.findByDoctorIdAndActiveTrue(doctorId)
                .stream()
                .filter(s -> s.getDayOfWeek() == targetDay)
                .collect(Collectors.toList());

        if (schedules.isEmpty()) return List.of();

        Set<LocalTime> bookedSlots = appointmentRepository
                .findByDoctorIdAndAppointmentDateAndStatusNot(doctorId, date, AppointmentStatus.CANCELLED)
                .stream()
                .map(Appointment::getStartTime)
                .collect(Collectors.toSet());

        List<LocalTime> available = new ArrayList<>();
        for (DoctorSchedule schedule : schedules) {
            LocalTime cursor = schedule.getStartTime();
            while (cursor.plusMinutes(SLOT_DURATION_MINUTES).compareTo(schedule.getEndTime()) <= 0) {
                if (!bookedSlots.contains(cursor)) available.add(cursor);
                cursor = cursor.plusMinutes(SLOT_DURATION_MINUTES);
            }
        }
        return available;
    }

    public AppointmentResponse bookForPatient(AppointmentBookRequest request) {
        if (request.getPatientUuid() == null || request.getPatientUuid().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "patientUuid is required for receptionist booking");
        }
        User patient = userRepository.findByUuid(request.getPatientUuid())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));
        return bookAppointment(request, patient);
    }

    public AppointmentResponse bookAppointment(AppointmentBookRequest request, User patient) {
        User doctor;
        if (request.getDoctorUuid() != null && !request.getDoctorUuid().isBlank()) {
            doctor = userRepository.findByUuid(request.getDoctorUuid())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
        } else if (request.getDoctorId() != null) {
            doctor = userRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Either doctorUuid or doctorId must be provided");
        }

        if (doctor.getRole() != Role.DOCTOR) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not a doctor");
        }

        boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
                doctor.getId(), request.getAppointmentDate(), request.getStartTime(), AppointmentStatus.CANCELLED);
        if (conflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This time slot is already booked. Please choose another slot.");
        }

        LocalTime endTime = request.getStartTime().plusMinutes(SLOT_DURATION_MINUTES);
        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .appointmentDate(request.getAppointmentDate())
                .startTime(request.getStartTime())
                .endTime(endTime)
                .notes(request.getNotes())
                .status(AppointmentStatus.PENDING)
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        notificationService.sendBookingReceivedEmail(saved);
        return toResponse(saved);
    }

    public AppointmentResponse confirmAppointment(Long appointmentId) {
        Appointment appointment = findById(appointmentId);
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        Appointment saved = appointmentRepository.save(appointment);
        notificationService.sendBookingConfirmation(saved);
        return toResponse(saved);
    }

    public AppointmentResponse cancelAppointment(Long appointmentId, String reason, User requestingUser) {
        Appointment appointment = findById(appointmentId);
        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment is already cancelled");
        }
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancellationReason(reason);
        Appointment saved = appointmentRepository.save(appointment);
        notificationService.sendCancellationNotice(saved);
        return toResponse(saved);
    }

    public AppointmentResponse completeAppointment(Long appointmentId) {
        Appointment appointment = findById(appointmentId);
        appointment.setStatus(AppointmentStatus.COMPLETED);
        return toResponse(appointmentRepository.save(appointment));
    }

    public AppointmentResponse noShow(Long appointmentId) {
        Appointment appointment = findById(appointmentId);
        appointment.setStatus(AppointmentStatus.NO_SHOW);
        return toResponse(appointmentRepository.save(appointment));
    }

    public AppointmentResponse getAppointmentByUuid(String uuid) {
        Appointment a = appointmentRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        return toResponse(a);
    }

    public AppointmentResponse rescheduleAppointment(String uuid, AppointmentBookRequest request) {
        Appointment appointment = appointmentRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (appointment.getStatus() == AppointmentStatus.CANCELLED || appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot reschedule a completed or cancelled appointment");
        }

        boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
                appointment.getDoctor().getId(), request.getAppointmentDate(), request.getStartTime(), AppointmentStatus.CANCELLED);
        if (conflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This time slot is already booked.");
        }

        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setStartTime(request.getStartTime());
        appointment.setEndTime(request.getStartTime().plusMinutes(SLOT_DURATION_MINUTES));
        if (request.getNotes() != null) {
            appointment.setNotes(request.getNotes());
        }
        appointment.setStatus(AppointmentStatus.PENDING); // Needs confirmation again
        
        Appointment saved = appointmentRepository.save(appointment);
        notificationService.sendBookingConfirmation(saved); // notify about reschedule
        return toResponse(saved);
    }

    public List<AppointmentResponse> getMyAppointments(Long patientId) {
        return appointmentRepository.findByPatientIdOrderByAppointmentDateDescStartTimeDesc(patientId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getDoctorAppointments(Long doctorId, LocalDate date) {
        return appointmentRepository.findByDoctorIdAndAppointmentDateOrderByStartTime(doctorId, date)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAllAppointments(LocalDate date) {
        List<Appointment> appts = date != null
                ? appointmentRepository.findByAppointmentDateOrderByStartTime(date)
                : appointmentRepository.findAll();
        return appts.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private Appointment findById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
    }

    public AppointmentResponse toResponse(Appointment a) {
        return AppointmentResponse.builder()
                .id(a.getId())
                .uuid(a.getUuid())
                .patientId(a.getPatient().getId())
                .patientName(a.getPatient().getFirstName() + " " + a.getPatient().getLastName())
                .doctorId(a.getDoctor().getId())
                .doctorName("Dr. " + a.getDoctor().getFirstName() + " " + a.getDoctor().getLastName())
                .appointmentDate(a.getAppointmentDate())
                .startTime(a.getStartTime())
                .endTime(a.getEndTime())
                .status(a.getStatus())
                .cancellationReason(a.getCancellationReason())
                .notes(a.getNotes())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
