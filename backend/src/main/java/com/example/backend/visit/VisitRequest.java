package com.example.backend.visit;

import lombok.Data;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Data
public class VisitRequest {

    @NotNull(message = "Patient is required")
    private Long patientId;

    @NotNull(message = "Visit date is required")
    private LocalDate visitDate;

    @Size(max = 1000, message = "Reason must not exceed 1000 characters")
    private String reasonForVisit;

    private String diagnosis;

    private String treatment;

    private String notes;

    private Boolean followUpRequired;

    private LocalDate nextReviewDate;
}
