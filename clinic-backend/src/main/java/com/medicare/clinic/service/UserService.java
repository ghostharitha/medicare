package com.medicare.clinic.service;

import com.medicare.clinic.dto.UpdateProfileRequest;
import com.medicare.clinic.dto.UserProfileDto;
import com.medicare.clinic.entity.Role;
import com.medicare.clinic.entity.User;
import com.medicare.clinic.repository.UserRepository;
import com.medicare.clinic.dto.RegisterRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserProfileDto getUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToDto(user);
    }

    public List<UserProfileDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<UserProfileDto> getAllDoctors() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.DOCTOR)
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<UserProfileDto> getAllPatients() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.PATIENT)
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public UserProfileDto updateProfile(String email, UpdateProfileRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setFirstName(req.getFirstName());
        user.setLastName(req.getLastName());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        return mapToDto(userRepository.save(user));
    }

    public UserProfileDto createStaff(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
        }
        Role userRole = Role.RECEPTIONIST;
        try { if (req.getRole() != null) userRole = Role.valueOf(req.getRole().toUpperCase()); } catch(Exception e) {}
        
        User user = User.builder()
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(userRole)
                .active(true)
                .build();
        return mapToDto(userRepository.save(user));
    }

    public UserProfileDto activateUser(String uuid) {
        User user = userRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setActive(true);
        return mapToDto(userRepository.save(user));
    }

    public UserProfileDto deactivateUser(String uuid) {
        User user = userRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setActive(false);
        return mapToDto(userRepository.save(user));
    }

    public void deleteUser(String uuid) {
        User user = userRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        userRepository.delete(user);
    }

    private UserProfileDto mapToDto(User user) {
        return UserProfileDto.builder()
                .uuid(user.getUuid())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .specialization(user.getSpecialization())
                .role(user.getRole().name())
                .active(user.isActive())
                .build();
    }
}
