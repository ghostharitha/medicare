package com.medicare.clinic.controller;

import com.medicare.clinic.dto.*;
import com.medicare.clinic.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/send-otp")
    public ResponseEntity<Void> sendOtp(@Valid @RequestBody SendOtpRequest request) {
        authService.sendOtp(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/verify-otp-login")
    public ResponseEntity<AuthResponse> verifyOtpLogin(@Valid @RequestBody VerifyOtpLoginRequest request) {
        return ResponseEntity.ok(authService.verifyOtpLogin(request));
    }

    @PostMapping("/forgot-password-phone")
    public ResponseEntity<Void> forgotPasswordPhone(@Valid @RequestBody SendOtpRequest request) {
        request.setPurpose("RESET");
        authService.sendOtp(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reset-password-otp")
    public ResponseEntity<Void> resetPasswordOtp(@Valid @RequestBody ResetPasswordOtpRequest request) {
        authService.resetPasswordOtp(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgotPassword(@Valid @RequestBody SendOtpRequest request) {
        return forgotPasswordPhone(request);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@Valid @RequestBody ResetPasswordOtpRequest request) {
        return resetPasswordOtp(request);
    }

    @GetMapping("/verify-email")
    public ResponseEntity<Void> verifyEmail(@RequestParam String token) {
        return ResponseEntity.ok().build();
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<AuthResponse> refreshToken(HttpServletRequest httpServletRequest) {
        String authHeader = httpServletRequest.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing token");
        }
        String token = authHeader.substring(7);
        return ResponseEntity.ok(authService.refreshToken(token));
    }
}
