package ma.fst.smartattend.domain.port.out;

import ma.fst.smartattend.domain.model.CourseSession;
import ma.fst.smartattend.domain.model.enums.SessionStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SessionRepository {
    CourseSession save(CourseSession session);
    Optional<CourseSession> findById(UUID id);
    Optional<CourseSession> findBySessionTokenHash(String tokenHash);
    List<CourseSession> findByEnseignantId(UUID enseignantId);
    List<CourseSession> findByModuleId(UUID moduleId);
    List<CourseSession> findByStatut(SessionStatus statut);
}
