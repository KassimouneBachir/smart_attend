package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.auth.LoginRequest;
import ma.fst.smartattend.application.dto.auth.LoginResponse;
import ma.fst.smartattend.application.dto.auth.RefreshTokenRequest;
import ma.fst.smartattend.application.dto.auth.RefreshTokenResponse;
import ma.fst.smartattend.domain.port.in.AuthUseCase;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthUseCase authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refresh(@RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refresh(request));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestParam String refreshToken) {
        authService.logout(refreshToken);
        return ResponseEntity.noContent().build();
    }
}