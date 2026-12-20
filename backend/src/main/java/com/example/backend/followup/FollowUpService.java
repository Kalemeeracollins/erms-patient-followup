package com.example.backend.followup;

import com.example.backend.audit.AuditService;
import com.example.backend.patient.Patient;
import com.example.backend.patient.PatientRepository;
import com.example.backend.visit.Visit;
import com.example.backend.visit.VisitRepository;
import com.example.backend.common.exception.BadRequestException;
import com.example.backend.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FollowUpService {

    private final FollowUpRepository followUpRepository;
    private final PatientRepository patientRepository;
    private final VisitRepository visitRepository;
    private final AuditService auditService;

    /*
     * CREATE FOLLOW-UP
     */
    public FollowUpResponse createFollowUp(FollowUpRequest request) {

        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Visit visit = visitRepository.findById(request.getVisitId())
                .orElseThrow(() -> new ResourceNotFoundException("Visit not found"));

        if (!visit.getPatient().getId().equals(patient.getId())) {
            throw new BadRequestException("Visit does not belong to the selected patient");
        }

        FollowUp followUp = FollowUp.builder()
                .patient(patient)
                .visit(visit)
                .followUpDate(request.getFollowUpDate())
                .reason(request.getReason())
                .notes(request.getNotes())
                .status(FollowUpStatus.PENDING)
                .notificationSent(false)
                .build();

        FollowUp saved = followUpRepository.save(followUp);
        auditService.logEntityAction("FOLLOW_UP_CREATED", "FOLLOW_UP", saved.getId());

        return mapToResponse(saved);
    }

    /*
     * GET ALL FOLLOWUPS
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getAllFollowUps() {

        return followUpRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * GET FOLLOWUP BY ID
     */
    @Transactional(readOnly = true)
    public FollowUpResponse getFollowUpById(Long id) {

        FollowUp followUp = followUpRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));

        return mapToResponse(followUp);
    }

    /*
     * GET PATIENT FOLLOWUPS
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getPatientFollowUps(Long patientId) {

        return followUpRepository.findByPatient_Id(patientId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * GET PENDING FOLLOWUPS
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getPendingFollowUps() {

        return followUpRepository.findByStatus(FollowUpStatus.PENDING)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * GET DUE TODAY
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getDueToday() {

        return followUpRepository.findByFollowUpDateAndStatus(
                        LocalDate.now(),
                        FollowUpStatus.PENDING)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * GET TODAY FOLLOWUPS (ALL STATUSES)
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getTodayFollowUps() {

        return followUpRepository.findByFollowUpDate(LocalDate.now())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * GET UPCOMING FOLLOWUPS
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getUpcomingFollowUps() {

        return followUpRepository.findByFollowUpDateAfter(LocalDate.now())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * GET OVERDUE FOLLOWUPS
     */
    @Transactional(readOnly = true)
    public List<FollowUpResponse> getOverdueFollowUps() {

        return followUpRepository.findByFollowUpDateBeforeAndStatus(
                        LocalDate.now(),
                        FollowUpStatus.PENDING
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /*
     * COMPLETE FOLLOWUP
     */
    public void completeFollowUp(Long id) {

        FollowUp followUp = followUpRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));

        followUp.setStatus(FollowUpStatus.COMPLETED);

        followUpRepository.save(followUp);
        auditService.logEntityAction("FOLLOW_UP_COMPLETED", "FOLLOW_UP", id);
    }

    /*
     * MARK MISSED
     */
    public void markMissed(Long id) {

        FollowUp followUp = followUpRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));

        followUp.setStatus(FollowUpStatus.MISSED);

        followUpRepository.save(followUp);
        auditService.logEntityAction("FOLLOW_UP_MISSED", "FOLLOW_UP", id);
    }

    /*
     * RESCHEDULE FOLLOWUP
     */
    public FollowUpResponse rescheduleFollowUp(Long id, LocalDate newDate, String reason) {

        FollowUp followUp = followUpRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));

        followUp.setFollowUpDate(newDate);
        followUp.setStatus(FollowUpStatus.PENDING);
        followUp.setNotificationSent(false);
        if (reason != null && !reason.isBlank()) {
            followUp.setNotes(reason);
        }

        FollowUp updated = followUpRepository.save(followUp);
        auditService.logEntityAction("FOLLOW_UP_RESCHEDULED", "FOLLOW_UP", id);

        return mapToResponse(updated);
    }

    public void cancelFollowUp(Long id) {
        FollowUp followUp = followUpRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));

        followUp.setStatus(FollowUpStatus.CANCELLED);
        followUpRepository.save(followUp);
        auditService.logEntityAction("FOLLOW_UP_CANCELLED", "FOLLOW_UP", id);
    }

    public void markNotificationSent(Long followUpId) {
        followUpRepository.findById(followUpId).ifPresent(followUp -> {
            followUp.setNotificationSent(true);
            followUpRepository.save(followUp);
        });
    }

    /*
     * RESPONSE MAPPER
     */
    private FollowUpResponse mapToResponse(FollowUp followUp) {

        return FollowUpResponse.builder()
                .id(followUp.getId())
                .patientId(followUp.getPatient().getId())
                .patientName(
                        followUp.getPatient().getFirstName()
                                + " "
                                + followUp.getPatient().getLastName()
                )
                .visitId(followUp.getVisit().getId())
                .followUpDate(followUp.getFollowUpDate())
                .reason(followUp.getReason())
                .status(followUp.getStatus().name())
                .notificationSent(followUp.getNotificationSent())
                .build();
    }
}
