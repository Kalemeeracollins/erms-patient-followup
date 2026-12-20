package com.example.backend.notification;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Data
public class NotificationRequest {

    @NotNull(message = "Follow-up is required")
    private Long followUpId;

    @NotBlank(message = "Notification message is required")
    @Size(max = 2000, message = "Notification message must not exceed 2000 characters")
    private String message;

    @NotNull(message = "Notification channel is required")
    private NotificationChannel channel;
}
