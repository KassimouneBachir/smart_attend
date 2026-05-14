package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.attendance.*;

public interface MarkAttendanceUseCase {
    RecognitionResponse markPresence(RecognitionRequest request);
}
