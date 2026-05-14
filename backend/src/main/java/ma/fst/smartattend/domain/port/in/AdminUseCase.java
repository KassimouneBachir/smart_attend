package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.admin.*;
import java.util.UUID;

public interface AdminUseCase {
    AdminStatsResponse getGlobalStats();
    void createTeacher(CreateTeacherRequest request);
    void createStudent(CreateStudentRequest request);
    void deactivateUser(UUID userId);
}