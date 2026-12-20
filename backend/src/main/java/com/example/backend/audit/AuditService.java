package com.example.backend.audit;

import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service for audit logging operations.
 * Logs important events like login, logout, user creation, and password changes.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditRepository auditRepository;

    /**
     * Log successful login.
     * @param userId user ID
     * @param username username
     */
    public void logLoginSuccess(Long userId, String username) {
        log.info("AUDIT - LOGIN_SUCCESS: userId={}, username={}", userId, username);
        record("LOGIN_SUCCESS", "USER", userId, username);
    }

    /**
     * Log failed login.
     * @param username username
     */
    public void logLoginFailure(String username) {
        log.warn("AUDIT - LOGIN_FAILURE: username={}", username);
    }

    /**
     * Log logout.
     * @param userId user ID
     * @param username username
     */
    public void logLogout(Long userId, String username) {
        log.info("AUDIT - LOGOUT: userId={}, username={}", userId, username);
        record("LOGOUT", "USER", userId, username);
    }

    /**
     * Log user creation.
     * @param userId user ID
     * @param username username
     */
    public void logUserCreation(Long userId, String username) {
        log.info("AUDIT - USER_CREATED: userId={}, username={}", userId, username);
        record("USER_CREATED", "USER", userId, username);
    }

    /**
     * Log user update.
     * @param userId user ID
     * @param fullName updated full name
     * @param email updated email
     */
    public void logUserUpdate(Long userId, String fullName, String email) {
        log.info("AUDIT - USER_UPDATED: userId={}", userId);
        record("USER_UPDATED", "USER", userId, null);
    }

    /**
     * Log user status change (activation/deactivation).
     * @param userId user ID
     * @param active activation status
     */
    public void logUserStatusChange(Long userId, boolean active) {
        String status = active ? "ACTIVATED" : "DEACTIVATED";
        log.info("AUDIT - USER_{}: userId={}", status, userId);
        record("USER_" + status, "USER", userId, null);
    }

    /**
     * Log password change.
     * @param userId user ID
     * @param username username
     */
    public void logPasswordChange(Long userId, String username) {
        log.info("AUDIT - PASSWORD_CHANGED: userId={}, username={}", userId, username);
    }

    /**
     * Log unauthorized access attempt.
     * @param username username
     * @param resource resource accessed
     */
    public void logUnauthorizedAccess(String username, String resource) {
        log.warn("AUDIT - UNAUTHORIZED_ACCESS: username={}, resource={}", username, resource);
        record("UNAUTHORIZED_ACCESS", "RESOURCE", null, username);
    }

    public void logEntityAction(String action, String entityType, Long entityId) {
        log.info("AUDIT - {}: entityType={}, entityId={}", action, entityType, entityId);
        record(action, entityType, entityId, null);
    }

    public List<AuditLog> getAll() {
        return auditRepository.findAll();
    }

    private void record(String action, String entityType, Long entityId, String explicitUsername) {
        String username = explicitUsername;
        if (username == null) {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            username = authentication != null && authentication.isAuthenticated()
                    ? authentication.getName()
                    : "system";
        }

        auditRepository.save(AuditLog.builder()
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .username(username)
                .build());
    }
}
