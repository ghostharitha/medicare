package com.medicare.clinic.controller;

import com.medicare.clinic.dto.UpdateProfileRequest;
import com.medicare.clinic.dto.UserProfileDto;
import com.medicare.clinic.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;
import com.medicare.clinic.dto.RegisterRequest;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> getCurrentUser(Authentication authentication) {
        return ResponseEntity.ok(userService.getUserProfile(authentication.getName()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileDto> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest req) {
        return ResponseEntity.ok(userService.updateProfile(authentication.getName(), req));
    }

    @PatchMapping("/me")
    public ResponseEntity<UserProfileDto> patchProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest req) {
        return ResponseEntity.ok(userService.updateProfile(authentication.getName(), req));
    }

    @PostMapping("/me/image")
    public ResponseEntity<UserProfileDto> uploadImage(
            Authentication authentication,
            @RequestParam("file") MultipartFile file) {
        // Mock image upload
        return ResponseEntity.ok(userService.getUserProfile(authentication.getName()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserProfileDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<UserProfileDto>> getDoctors() {
        return ResponseEntity.ok(userService.getAllDoctors());
    }

    @GetMapping("/patients")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<List<UserProfileDto>> getPatients() {
        return ResponseEntity.ok(userService.getAllPatients());
    }

    @PostMapping("/staff")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserProfileDto> createStaff(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(userService.createStaff(req));
    }

    @PutMapping("/{uuid}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserProfileDto> activateUser(@PathVariable String uuid) {
        return ResponseEntity.ok(userService.activateUser(uuid));
    }

    @PutMapping("/{uuid}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserProfileDto> deactivateUser(@PathVariable String uuid) {
        return ResponseEntity.ok(userService.deactivateUser(uuid));
    }

    @DeleteMapping("/{uuid}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable String uuid) {
        userService.deleteUser(uuid);
        return ResponseEntity.ok().build();
    }
}
