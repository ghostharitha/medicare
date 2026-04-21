package com.medicare.clinic.service;

import com.medicare.clinic.entity.OtpLog;
import com.medicare.clinic.repository.OtpRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class OtpService {

    private final OtpRepository otpRepository;
    private final SmsService smsService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.otp.expiry-minutes:10}")
    private int expiryMinutes;

    private static final SecureRandom RANDOM = new SecureRandom();

    /**
     * Generates a 6-digit OTP, stores a BCrypt hash, and sends it via SMS.
     */
    public void generateAndSendOtp(String phone, String purpose) {
        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        String hashedOtp = passwordEncoder.encode(otp);

        OtpLog entry = OtpLog.builder()
                .phone(phone)
                .otpHash(hashedOtp)
                .purpose(purpose)
                .expiresAt(LocalDateTime.now().plusMinutes(expiryMinutes))
                .build();
        otpRepository.save(entry);

        String message = String.format("[Medicare Clinic] Your OTP is %s. Valid for %d minutes. Do not share this code.", otp, expiryMinutes);
        smsService.sendSms(phone, message);
    }

    /**
     * Verifies the provided OTP against the stored hash.
     * Marks it as used on success. Returns false if expired, already used, or wrong.
     */
    public boolean verifyOtp(String phone, String otp, String purpose) {
        return otpRepository
                .findTopByPhoneAndPurposeAndUsedFalseOrderByCreatedAtDesc(phone, purpose)
                .map(record -> {
                    if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
                        return false; // expired
                    }
                    boolean matches = passwordEncoder.matches(otp, record.getOtpHash());
                    if (matches) {
                        record.setUsed(true);
                        otpRepository.save(record);
                    }
                    return matches;
                })
                .orElse(false);
    }
}
