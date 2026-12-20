package com.example.backend.patient;

import lombok.Data;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Data
public class PatientRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100, message = "First name must not exceed 100 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100, message = "Last name must not exceed 100 characters")
    private String lastName;

    private Gender gender;

    private LocalDate dateOfBirth;

    @NotBlank(message = "Phone number is required")
    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phoneNumber;

    private String alternativePhoneNumber;

    @Email(message = "Email should be valid")
    private String email;

    private String address;

    private String occupation;

    private String nationalId;

    private String emergencyContactName;

    private String emergencyContactPhone;

    private String allergies;

    private String bloodGroup;
}
