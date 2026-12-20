package com.example.backend.auth;

import com.example.backend.audit.AuditService;
import com.example.backend.auth.dto.RegisterRequest;
import com.example.backend.common.exception.BadRequestException;
import com.example.backend.security.JwtService;
import com.example.backend.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private AuditService auditService;

    @InjectMocks
    private AuthService authService;

    @Test
    void publicRegistrationRejectsPrivilegedRole() {
        RegisterRequest request = RegisterRequest.builder()
                .username("new-admin")
                .email("new-admin@example.test")
                .fullName("New Admin")
                .password("a-secure-password")
                .confirmPassword("a-secure-password")
                .role("ADMIN")
                .build();

        when(userRepository.existsByUsername(request.getUsername())).thenReturn(false);
        when(userRepository.existsByEmail(request.getEmail())).thenReturn(false);

        assertThrows(BadRequestException.class, () -> authService.register(request));
    }
}
