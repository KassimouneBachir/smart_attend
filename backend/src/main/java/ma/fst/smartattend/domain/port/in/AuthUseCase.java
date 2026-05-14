package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.auth.*;

public interface AuthUseCase {
    LoginResponse login(LoginRequest request);
    RefreshTokenResponse refresh(RefreshTokenRequest request);
    void logout(String refreshToken);
}