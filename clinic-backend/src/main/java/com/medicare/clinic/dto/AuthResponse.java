package com.medicare.clinic.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private String accessToken;
    private String uuid;
    private String firstName;
    private String lastName;
    private String email;
    private String role;
    private String phone;
}
