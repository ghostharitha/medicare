package com.medicare.clinic.service;

import com.medicare.clinic.dto.DoctorScheduleRequest;
import com.medicare.clinic.dto.DoctorScheduleResponse;
import com.medicare.clinic.entity.DoctorSchedule;
import com.medicare.clinic.entity.Role;
import com.medicare.clinic.entity.User;
import com.medicare.clinic.repository.DoctorScheduleRepository;
import com.medicare.clinic.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class DoctorScheduleService {

    private final DoctorScheduleRepository scheduleRepository;
    private final UserRepository userRepository;

    public DoctorScheduleResponse createSchedule(DoctorScheduleRequest request) {
        User doctor = userRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

        if (doctor.getRole() != Role.DOCTOR) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not a doctor");
        }

        DoctorSchedule schedule = DoctorSchedule.builder()
                .doctor(doctor)
                .dayOfWeek(request.getDayOfWeek())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .build();

        return toResponse(scheduleRepository.save(schedule));
    }

    public List<DoctorScheduleResponse> getSchedulesByDoctor(Long doctorId) {
        return scheduleRepository.findByDoctorIdAndActiveTrue(doctorId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public void deleteSchedule(Long id) {
        DoctorSchedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Schedule not found"));
        schedule.setActive(false);
        scheduleRepository.save(schedule);
    }

    private DoctorScheduleResponse toResponse(DoctorSchedule s) {
        return DoctorScheduleResponse.builder()
                .id(s.getId())
                .doctorId(s.getDoctor().getId())
                .doctorName(s.getDoctor().getFirstName() + " " + s.getDoctor().getLastName())
                .dayOfWeek(s.getDayOfWeek())
                .startTime(s.getStartTime())
                .endTime(s.getEndTime())
                .active(s.isActive())
                .build();
    }
}
