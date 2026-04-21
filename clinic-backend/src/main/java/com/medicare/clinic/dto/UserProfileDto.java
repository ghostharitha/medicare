package com.medicare.clinic.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileDto {
    private String uuid;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String specialization;
    private String role;
    private boolean active;
}

