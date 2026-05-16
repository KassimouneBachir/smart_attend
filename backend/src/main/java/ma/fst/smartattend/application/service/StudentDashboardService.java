package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.model.Attendance;
import ma.fst.smartattend.infrastructure.persistence.AttendanceJpaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StudentDashboardService {

    private final AttendanceJpaRepository attendanceRepository;

    /**
     * Récupère toutes les présences d'un étudiant pour ses statistiques.
     */
    public List<Attendance> getMyAttendanceHistory(UUID studentId) {
        // Cette méthode nécessite l'ajout de findByStudentId dans ton AttendanceJpaRepository
        return attendanceRepository.findByStudentId(studentId);
    }
}