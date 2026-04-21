package com.medicare.clinic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class SendOtpRequest {

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "Invalid phone number format")
    private String phone;

    @NotBlank(message = "Purpose is required")
    @Pattern(regexp = "LOGIN|RESET", message = "Purpose must be LOGIN or RESET")
    private String purpose;
}
