package com.example.backend.user.dto;

import lombok.Data;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Data
public class CreateUserRequest {
    @NotBlank
    @Size(min = 3, max = 50)
    private String username;
    @NotBlank
    @Size(min = 12, max = 100)
    private String password;
    @NotBlank
    @Size(max = 100)
    private String fullName;
    @NotBlank
    @Email
    private String email;
    private String phoneNumber;
    @NotBlank
    private String role;
}
