package com.medicare.clinic.repository;

import com.medicare.clinic.entity.Appointment;
import com.medicare.clinic.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    java.util.Optional<Appointment> findByUuid(String uuid);

    /**
     * Returns true if a non-cancelled appointment already exists for this doctor/date/slot.
     * Used for double-booking prevention.
     */
    boolean existsByDoctorIdAndAppointmentDateAndStartTimeAndStatusNot(
            Long doctorId, LocalDate appointmentDate, LocalTime startTime, AppointmentStatus status);

    List<Appointment> findByPatientIdOrderByAppointmentDateDescStartTimeDesc(Long patientId);

    List<Appointment> findByDoctorIdAndAppointmentDateOrderByStartTime(Long doctorId, LocalDate appointmentDate);

    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(
            Long doctorId, LocalDate appointmentDate, AppointmentStatus status);

    List<Appointment> findByAppointmentDateOrderByStartTime(LocalDate appointmentDate);
}
