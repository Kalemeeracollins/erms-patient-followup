package com.example.backend.followup;

import lombok.Data;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Data
public class FollowUpRequest {

    @NotNull(message = "Patient is required")
    private Long patientId;

    @NotNull(message = "Visit is required")
    private Long visitId;

    @NotNull(message = "Follow-up date is required")
    @FutureOrPresent(message = "Follow-up date must be today or in the future")
    private LocalDate followUpDate;

    private String reason;

    @Size(max = 2000, message = "Notes must not exceed 2000 characters")
    private String notes;
}
