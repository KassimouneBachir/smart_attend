package ma.fst.smartattend.domain.port.out;

import ma.fst.smartattend.domain.model.Attendance;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AttendanceRepository {
    
    // Sauvegarder une présence
    Attendance save(Attendance attendance);

    // Trouver une présence spécifique (Utilisé pour vérifier les doublons)
    // On utilise session et student pour coller aux noms de tes entités
    Optional<Attendance> findBySessionIdAndStudentId(UUID sessionId, UUID studentId);

    // Récupérer toutes les présences d'une séance (pour le prof)
    List<Attendance> findBySessionId(UUID sessionId);

    // Récupérer l'historique d'un étudiant (pour le dashboard étudiant)
    List<Attendance> findByStudentId(UUID studentId);

    // Statistiques pour le calcul du taux d'absence (SIT-Security)
    long countBySessionModuleIdAndStudentIdAndStatut(UUID moduleId, UUID studentId, String statut);

    // Compter le nombre total de séances pour un module
    // Note : Cela devra probablement pointer vers un SessionRepository à terme
    long countTotalSessionsByModuleId(UUID moduleId);

    // Vérification rapide d'existence
    boolean existsByStudentIdAndSessionId(UUID studentId, UUID sessionId);
}