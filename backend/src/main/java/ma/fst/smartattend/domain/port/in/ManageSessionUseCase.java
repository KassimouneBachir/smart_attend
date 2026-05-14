package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.session.*;
import java.util.List;
import java.util.UUID;

public interface ManageSessionUseCase {
    SessionResponse createSession(CreateSessionRequest request);
    SessionResponse openSession(UUID sessionId);
    SessionResponse closeSession(UUID sessionId);
    List<SessionResponse> getTeacherSessions(UUID teacherId);
}