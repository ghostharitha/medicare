package com.medicare.clinic.controller;

import com.medicare.clinic.dto.AppointmentBookRequest;
import com.medicare.clinic.dto.AppointmentCancelRequest;
import com.medicare.clinic.dto.AppointmentResponse;
import com.medicare.clinic.entity.Appointment;
import com.medicare.clinic.entity.User;
import com.medicare.clinic.repository.AppointmentRepository;
import com.medicare.clinic.repository.UserRepository;
import com.medicare.clinic.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

    @GetMapping("/slots")
    public ResponseEntity<List<LocalTime>> getAvailableSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(appointmentService.getAvailableSlots(doctorId, date));
    }

    @GetMapping("/{uuid}")
    public ResponseEntity<AppointmentResponse> getAppointment(@PathVariable String uuid) {
        return ResponseEntity.ok(appointmentService.getAppointmentByUuid(uuid));
    }

    @PutMapping("/{uuid}/reschedule")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentResponse> rescheduleAppointment(
            @PathVariable String uuid,
            @Valid @RequestBody AppointmentBookRequest request) {
        return ResponseEntity.ok(appointmentService.rescheduleAppointment(uuid, request));
    }

    @PostMapping("/book")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<AppointmentResponse> bookAppointment(
            @Valid @RequestBody AppointmentBookRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User patient = resolveUser(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(appointmentService.bookAppointment(request, patient));
    }

    @PostMapping("/book-for-patient")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentResponse> bookForPatient(
            @Valid @RequestBody AppointmentBookRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(appointmentService.bookForPatient(request));
    }

    @PutMapping("/{uuid}/cancel")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentResponse> cancelAppointment(
            @PathVariable String uuid,
            @RequestBody AppointmentCancelRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User requestingUser = resolveUser(userDetails.getUsername());
        // Resolve appointment by uuid to get numeric id for service
        Appointment appointment = appointmentRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        return ResponseEntity.ok(appointmentService.cancelAppointment(appointment.getId(), request.getReason(), requestingUser));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<List<AppointmentResponse>> getMyAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        User patient = resolveUser(userDetails.getUsername());
        return ResponseEntity.ok(appointmentService.getMyAppointments(patient.getId()));
    }

    @GetMapping("/doctor/today")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<List<AppointmentResponse>> getDoctorTodayAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        User doctor = resolveUser(userDetails.getUsername());
        return ResponseEntity.ok(appointmentService.getDoctorAppointments(doctor.getId(), LocalDate.now()));
    }

    @GetMapping("/doctor/{doctorId}")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<List<AppointmentResponse>> getDoctorAppointments(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(appointmentService.getDoctorAppointments(doctorId, date));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<List<AppointmentResponse>> getAllAppointments(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(appointmentService.getAllAppointments(date));
    }

    @PutMapping("/{uuid}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentResponse> confirmAppointment(@PathVariable String uuid) {
        Appointment appt = appointmentRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        return ResponseEntity.ok(appointmentService.confirmAppointment(appt.getId()));
    }

    @PutMapping("/{uuid}/complete")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentResponse> completeAppointment(@PathVariable String uuid) {
        Appointment appt = appointmentRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        return ResponseEntity.ok(appointmentService.completeAppointment(appt.getId()));
    }

    @PutMapping("/{uuid}/no-show")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentResponse> markNoShow(@PathVariable String uuid) {
        Appointment appt = appointmentRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        return ResponseEntity.ok(appointmentService.noShow(appt.getId()));
    }

    private User resolveUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
