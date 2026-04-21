package com.medicare.clinic.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AppointmentBookRequest {

    /**
     * Patient UUID — required when a RECEPTIONIST books on behalf of a patient.
     */
    private String patientUuid;

    /**
     * Doctor's UUID (preferred, used by patient-facing booking flow).
     * Either doctorUuid OR doctorId (Long) must be provided.
     */
    private String doctorUuid;

    /**
     * Numeric doctor ID — kept for internal/admin use.
     * Ignored when doctorUuid is provided.
     */
    private Long doctorId;

    @NotNull(message = "Appointment date is required")
    private LocalDate appointmentDate;

    @NotNull(message = "Start time is required")
    private LocalTime startTime;

    private String notes;
}
