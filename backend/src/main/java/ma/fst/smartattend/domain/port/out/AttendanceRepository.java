package ma.fst.smartattend.domain.port.out;

import ma.fst.smartattend.domain.model.Attendance;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AttendanceRepository {
    Attendance save(Attendance attendance);
    Optional<Attendance> findBySeanceIdAndEtudiantId(UUID seanceId, UUID etudiantId);
    List<Attendance> findBySeanceId(UUID seanceId);
    List<Attendance> findByEtudiantId(UUID etudiantId);
    long countPresentByModuleAndEtudiant(UUID moduleId, UUID etudiantId);
    long countSeancesByModule(UUID moduleId);
}
