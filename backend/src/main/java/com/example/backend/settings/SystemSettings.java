package com.example.backend.settings;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "system_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SystemSettings {

    @Id
    private Integer id;

    @Column(nullable = false)
    private String hospitalName;

    @Column(nullable = false)
    private String shortName;

    private String address;
    private String phone;
    private String email;

    @Column(nullable = false)
    private String timeZone;

    @Column(nullable = false)
    private String currency;

    @Column(nullable = false)
    private String primaryColor;
}
