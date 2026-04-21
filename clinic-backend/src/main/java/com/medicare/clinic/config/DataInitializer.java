package com.medicare.clinic.config;

import com.medicare.clinic.entity.*;
import com.medicare.clinic.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Objects;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DoctorScheduleRepository doctorScheduleRepository;
    private final AppointmentRepository appointmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already has data — skipping seed.");
            return;
        }

        log.info("Seeding sample data...");

        // ── Users ──────────────────────────────────────────────────────
        String pw = passwordEncoder.encode("Admin@123");

        User admin = Objects.requireNonNull(userRepository.save(User.builder()
                .firstName("Super").lastName("Admin")
                .email("admin@medicare.com").password(pw)
                .phone("0771000001").role(Role.ADMIN).active(true).build()));

        User doctor1 = Objects.requireNonNull(userRepository.save(User.builder()
                .firstName("Amara").lastName("Perera")
                .email("dr.amara@medicare.com").password(passwordEncoder.encode("Doctor@123"))
                .phone("0772000001").specialization("Cardiology")
                .role(Role.DOCTOR).active(true).build()));

        User doctor2 = Objects.requireNonNull(userRepository.save(User.builder()
                .firstName("Nimal").lastName("Silva")
                .email("dr.nimal@medicare.com").password(passwordEncoder.encode("Doctor@123"))
                .phone("0772000002").specialization("Neurology")
                .role(Role.DOCTOR).active(true).build()));

        User patient1 = Objects.requireNonNull(userRepository.save(User.builder()
                .firstName("Kamal").lastName("Fernando")
                .email("kamal@gmail.com").password(passwordEncoder.encode("Patient@123"))
                .phone("0773000001").role(Role.PATIENT).active(true).build()));

        User patient2 = Objects.requireNonNull(userRepository.save(User.builder()
                .firstName("Sitha").lastName("Rathnayake")
                .email("sitha@gmail.com").password(passwordEncoder.encode("Patient@123"))
                .phone("0773000002").role(Role.PATIENT).active(true).build()));

        User patient3 = Objects.requireNonNull(userRepository.save(User.builder()
                .firstName("Dilshan").lastName("Jayawardene")
                .email("dilshan@gmail.com").password(passwordEncoder.encode("Patient@123"))
                .phone("0773000003").role(Role.PATIENT).active(true).build()));

        userRepository.save(User.builder()
                .firstName("Priya").lastName("Kumari")
                .email("receptionist@medicare.com").password(passwordEncoder.encode("Staff@123"))
                .phone("0774000001").role(Role.RECEPTIONIST).active(true).build());



        // ── Doctor Schedules ──────────────────────────────────────────
        List<DayOfWeek> weekdays = List.of(
                DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY,
                DayOfWeek.THURSDAY, DayOfWeek.FRIDAY);

        for (DayOfWeek day : weekdays) {
            doctorScheduleRepository.save(DoctorSchedule.builder()
                    .doctor(doctor1).dayOfWeek(day)
                    .startTime(LocalTime.of(9, 0)).endTime(LocalTime.of(13, 0))
                    .active(true).build());

            doctorScheduleRepository.save(DoctorSchedule.builder()
                    .doctor(doctor2).dayOfWeek(day)
                    .startTime(LocalTime.of(14, 0)).endTime(LocalTime.of(18, 0))
                    .active(true).build());
        }

        // Saturday morning for doctor1
        doctorScheduleRepository.save(DoctorSchedule.builder()
                .doctor(doctor1).dayOfWeek(DayOfWeek.SATURDAY)
                .startTime(LocalTime.of(9, 0)).endTime(LocalTime.of(12, 0))
                .active(true).build());

        // ── Sample Appointments ───────────────────────────────────────
        appointmentRepository.save(Appointment.builder()
                .patient(patient1).doctor(doctor1)
                .appointmentDate(LocalDate.now().plusDays(1))
                .startTime(LocalTime.of(9, 0)).endTime(LocalTime.of(9, 30))
                .status(AppointmentStatus.CONFIRMED)
                .notes("Routine cardiac check-up").build());

        appointmentRepository.save(Appointment.builder()
                .patient(patient2).doctor(doctor1)
                .appointmentDate(LocalDate.now().plusDays(2))
                .startTime(LocalTime.of(10, 0)).endTime(LocalTime.of(10, 30))
                .status(AppointmentStatus.PENDING)
                .notes("Follow-up consultation").build());

        appointmentRepository.save(Appointment.builder()
                .patient(patient3).doctor(doctor2)
                .appointmentDate(LocalDate.now().minusDays(3))
                .startTime(LocalTime.of(14, 0)).endTime(LocalTime.of(14, 30))
                .status(AppointmentStatus.COMPLETED)
                .notes("Migraine assessment").build());

        appointmentRepository.save(Appointment.builder()
                .patient(patient1).doctor(doctor2)
                .appointmentDate(LocalDate.now().minusDays(7))
                .startTime(LocalTime.of(15, 0)).endTime(LocalTime.of(15, 30))
                .status(AppointmentStatus.COMPLETED)
                .notes("Initial neurology consultation").build());

        log.info("✅ Sample data seeded successfully!");
        log.info("──────────────────────────────────");
        log.info("LOGIN CREDENTIALS:");
        log.info("  Admin       : admin@medicare.com        / Admin@123");
        log.info("  Doctor 1    : dr.amara@medicare.com     / Doctor@123  (Cardiology)");
        log.info("  Doctor 2    : dr.nimal@medicare.com     / Doctor@123  (Neurology)");
        log.info("  Patient 1   : kamal@gmail.com           / Patient@123");
        log.info("  Patient 2   : sitha@gmail.com           / Patient@123");
        log.info("  Patient 3   : dilshan@gmail.com         / Patient@123");
        log.info("  Receptionist: receptionist@medicare.com / Staff@123");

        log.info("──────────────────────────────────");
    }
}
