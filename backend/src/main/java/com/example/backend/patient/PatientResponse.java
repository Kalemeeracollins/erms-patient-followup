package com.example.backend.patient;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PatientResponse {

    private Long id;

    private String patientNumber;

    private String fullName;

    private String gender;

    private Integer age;

    private String phoneNumber;

    private String email;

    private Boolean active;

    private Boolean deceased;

    private String dateOfBirth;

    private String alternativePhoneNumber;

    private String address;

    private String occupation;

    private String nationalId;

    private String emergencyContactName;

    private String emergencyContactPhone;

    private String allergies;

    private String bloodGroup;
}