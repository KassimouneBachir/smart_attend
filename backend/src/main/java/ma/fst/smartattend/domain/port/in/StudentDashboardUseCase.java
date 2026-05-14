package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.student.AbsenceModuleResponse;
import java.util.List;
import java.util.UUID;

public interface StudentDashboardUseCase {
    List<AbsenceModuleResponse> getMyAbsences(UUID studentId);
    double getOverallAttendanceRate(UUID studentId);
}