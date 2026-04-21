package com.medicare.clinic.controller;

import com.medicare.clinic.dto.UserProfileDto;
import com.medicare.clinic.service.AppointmentService;
import com.medicare.clinic.service.UserService;
import com.medicare.clinic.repository.UserRepository;
import com.medicare.clinic.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final AppointmentService appointmentService;
    private final UserRepository userRepository;
    private final UserService userService;

    /**
     * GET /api/doctors — list all doctors (public, no auth required).
     */
    @GetMapping
    public ResponseEntity<List<UserProfileDto>> listDoctors() {
        return ResponseEntity.ok(userService.getAllDoctors());
    }

    /**
     * GET /api/doctors/{uuid}/availability?date=YYYY-MM-DD — available time slots.
     */
    @GetMapping("/{uuid}/availability")
    public ResponseEntity<List<LocalTime>> getAvailableSlotsByUuid(
            @PathVariable String uuid,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        User doctor = userRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

        return ResponseEntity.ok(appointmentService.getAvailableSlots(doctor.getId(), date));
    }
}
