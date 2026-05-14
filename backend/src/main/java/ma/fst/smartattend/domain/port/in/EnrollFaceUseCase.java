package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.enrollment.EnrollRequest;

public interface EnrollFaceUseCase {
    void enroll(EnrollRequest request);
    void deleteBiometricData(java.util.UUID studentId);
}