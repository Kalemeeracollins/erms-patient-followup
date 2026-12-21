package com.example.backend.settings;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/system/settings")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class SystemSettingsController {

    private final SystemSettingsRepository repository;

    @GetMapping
    public ResponseEntity<SystemSettings> getSettings() {
        return ResponseEntity.ok(repository.findById(1).orElseGet(this::defaults));
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSettings> updateSettings(@RequestBody SystemSettings settings) {
        settings.setId(1);
        settings.setHospitalName(defaultIfBlank(settings.getHospitalName(), "Hospital"));
        settings.setShortName(defaultIfBlank(settings.getShortName(), "Careflow"));
        settings.setTimeZone(defaultIfBlank(settings.getTimeZone(), "Africa/Kampala"));
        settings.setCurrency(defaultIfBlank(settings.getCurrency(), "UGX"));
        settings.setPrimaryColor(defaultIfBlank(settings.getPrimaryColor(), "#0e7490"));
        return ResponseEntity.ok(repository.save(settings));
    }

    private SystemSettings defaults() {
        return SystemSettings.builder()
                .id(1)
                .hospitalName("Hospital")
                .shortName("Careflow")
                .address("")
                .phone("")
                .email("")
                .timeZone("Africa/Kampala")
                .currency("UGX")
                .primaryColor("#0e7490")
                .build();
    }

    private String defaultIfBlank(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }
}
