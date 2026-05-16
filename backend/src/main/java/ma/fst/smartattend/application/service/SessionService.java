package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.session.*;
import ma.fst.smartattend.domain.model.CourseSession;
import ma.fst.smartattend.domain.model.enums.SessionStatus;
import ma.fst.smartattend.domain.port.in.ManageSessionUseCase;
import ma.fst.smartattend.infrastructure.persistence.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SessionService implements ManageSessionUseCase {

    private final SessionJpaRepository sessionRepository;
    private final TeacherJpaRepository teacherRepository;
    private final ModuleJpaRepository moduleRepository; // Nécessaire pour le moduleId
    private final SalleJpaRepository salleRepository;   // Nécessaire pour le salleId

    @Override
    @Transactional
    public SessionResponse createSession(CreateSessionRequest request) {
        // Note: Dans un vrai scénario, on récupère l'ID de l'enseignant depuis le SecurityContext
        // Ici, nous supposons que l'enseignant est celui qui fait la requête
        
        var enseignant = teacherRepository.findById(request.getTeacherId()) // Utilise le champ du DTO
            .orElseThrow(() -> new RuntimeException("Enseignant non trouvé"));

        var module = moduleRepository.findById(request.getModuleId())
                .orElseThrow(() -> new RuntimeException("Module non trouvé"));
        
        var salle = salleRepository.findById(request.getSalleId())
                .orElseThrow(() -> new RuntimeException("Salle non trouvée"));

        // Conversion LocalDateTime (DTO) -> Instant (Entité)
        Instant startInstant = request.getDateDebut().toInstant(ZoneOffset.UTC);
        Instant endInstant = startInstant.plusSeconds(request.getDureeMinutes() * 60L);

        CourseSession session = CourseSession.builder()
                .module(module)
                .salle(salle)
                .dateDebut(startInstant)
                .dateFin(endInstant)
                .enseignant(enseignant)
                .statut(SessionStatus.PLANNED)
                .build();

        return mapToResponse(sessionRepository.save(session));
    }

    @Override
    @Transactional
    public SessionResponse openSession(UUID sessionId) {
        CourseSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        if (session.getStatut() != SessionStatus.PLANNED) {
            throw new IllegalStateException("Seule une séance planifiée peut être ouverte.");
        }

        session.setStatut(SessionStatus.OPEN);
        // On peut mettre à jour dateDebut avec l'heure réelle d'ouverture
        session.setDateDebut(Instant.now()); 
        
        return mapToResponse(sessionRepository.save(session));
    }

    @Override
    @Transactional
    public SessionResponse closeSession(UUID sessionId) {
        CourseSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        session.setStatut(SessionStatus.CLOSED);
        session.setDateFin(Instant.now());

        return mapToResponse(sessionRepository.save(session));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SessionResponse> getTeacherSessions(UUID teacherId) {
        return sessionRepository.findByEnseignantIdOrderByDateDebutDesc(teacherId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private SessionResponse mapToResponse(CourseSession s) {
        return SessionResponse.builder()
                .id(s.getId())
                .statut(s.getStatut().name())
                .startTime(s.getDateDebut())
                .endTime(s.getDateFin())
                .build();
    }
}