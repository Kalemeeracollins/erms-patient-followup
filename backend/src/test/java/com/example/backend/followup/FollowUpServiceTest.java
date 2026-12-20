package com.example.backend.followup;

import com.example.backend.audit.AuditService;
import com.example.backend.common.exception.BadRequestException;
import com.example.backend.patient.Patient;
import com.example.backend.patient.PatientRepository;
import com.example.backend.visit.Visit;
import com.example.backend.visit.VisitRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FollowUpServiceTest {

    @Mock
    private FollowUpRepository followUpRepository;

    @Mock
    private PatientRepository patientRepository;

    @Mock
    private VisitRepository visitRepository;

    @Mock
    private AuditService auditService;

    @InjectMocks
    private FollowUpService followUpService;

    @Test
    void createFollowUpRejectsVisitBelongingToAnotherPatient() {
        Patient selectedPatient = Patient.builder().id(1L).build();
        Patient visitPatient = Patient.builder().id(2L).build();
        Visit visit = Visit.builder().id(10L).patient(visitPatient).build();

        when(patientRepository.findById(1L)).thenReturn(Optional.of(selectedPatient));
        when(visitRepository.findById(10L)).thenReturn(Optional.of(visit));

        FollowUpRequest request = new FollowUpRequest();
        request.setPatientId(1L);
        request.setVisitId(10L);
        request.setFollowUpDate(LocalDate.now().plusDays(1));

        assertThrows(BadRequestException.class, () -> followUpService.createFollowUp(request));
    }
}
