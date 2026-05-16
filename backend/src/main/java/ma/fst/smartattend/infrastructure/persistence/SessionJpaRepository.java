package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.CourseSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SessionJpaRepository extends JpaRepository<CourseSession, UUID> {

    // On utilise EnseignantId car le champ dans CourseSession est "private Teacher enseignant"
    // On utilise DateDebut car le champ est "private Instant dateDebut"
    List<CourseSession> findByEnseignantIdOrderByDateDebutDesc(UUID teacherId);
}