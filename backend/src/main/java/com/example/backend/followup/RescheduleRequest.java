package com.example.backend.followup;

import lombok.Data;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Data
public class RescheduleRequest {

    @NotNull(message = "New follow-up date is required")
    @Future(message = "Rescheduled date must be in the future")
    private LocalDate newDate;

    @Size(max = 1000, message = "Reschedule reason must not exceed 1000 characters")
    private String reason;
}
