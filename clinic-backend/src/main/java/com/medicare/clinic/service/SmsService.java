package com.medicare.clinic.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class SmsService {

    @Value("${app.sms.enabled:false}")
    private boolean smsEnabled;

    @Value("${app.sms.twilio.account-sid:}")
    private String accountSid;

    @Value("${app.sms.twilio.auth-token:}")
    private String authToken;

    @Value("${app.sms.twilio.from-number:}")
    private String fromNumber;

    /**
     * Sends an SMS to the given phone number.
     * If Twilio is not configured (sms.enabled=false), logs the message to console.
     */
    public void sendSms(String toPhone, String message) {
        if (!smsEnabled || accountSid.isBlank() || authToken.isBlank()) {
            // Dev fallback: log OTP to console so developer can see it
            log.info("╔═══════════════════════════════════════════════╗");
            log.info("║  [SMS SIMULATION – configure Twilio for real] ║");
            log.info("║  To     : {}                                   ", toPhone);
            log.info("║  Message: {}                                   ", message);
            log.info("╚═══════════════════════════════════════════════╝");
            return;
        }

        // Real Twilio SMS
        try {
            com.twilio.Twilio.init(accountSid, authToken);
            com.twilio.rest.api.v2010.account.Message.creator(
                    new com.twilio.type.PhoneNumber(toPhone),
                    new com.twilio.type.PhoneNumber(fromNumber),
                    message
            ).create();
            log.info("SMS sent to {}", toPhone);
        } catch (Exception e) {
            log.error("Failed to send SMS to {}: {}", toPhone, e.getMessage());
        }
    }
}
