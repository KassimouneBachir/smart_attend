package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AttendanceJpaRepository extends JpaRepository<Attendance, UUID> {
    
    // Ajoute cette ligne ici :
    List<Attendance> findByStudentId(UUID studentId);

    // Rappel : tu as aussi besoin de celle-ci pour le AttendanceService
    boolean existsByStudentIdAndSessionId(UUID studentId, UUID sessionId);
}