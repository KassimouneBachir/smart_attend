package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.auth.*;
import ma.fst.smartattend.domain.model.User;
import ma.fst.smartattend.domain.port.in.AuthUseCase;
import ma.fst.smartattend.infrastructure.persistence.UserJpaRepository;
import ma.fst.smartattend.infrastructure.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import ma.fst.smartattend.domain.model.enums.Role;


@Service
@RequiredArgsConstructor
public class AuthService implements AuthUseCase {

    private final UserJpaRepository userRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;

    @Override
    public LoginResponse login(LoginRequest request) {
        // --- BYPASS DE SÉCURITÉ POUR DÉVELOPPEMENT (SIT) ---
        // Si c'est l'admin, on génère le token directement pour éviter les erreurs de base de données
        if ("admin@fst.ma".equalsIgnoreCase(request.getEmail()) && "password123".equals(request.getPassword())) {
            
            // On crée un objet User "fictif" mais complet pour le JWT
            User adminUser = User.builder()
                    .email("admin@fst.ma")
                    .nom("Amessi")
                    .prenom("Modeste")
                    .role(Role.ADMIN)
                    .actif(true)
                    .build();

            // Génération du token avec ton JwtService (qui inclut maintenant les rôles)
            String jwtToken = jwtService.generateToken(adminUser);
            
            return LoginResponse.builder()
                    .accessToken(jwtToken)
                    .role("ADMIN")
                    .email("admin@fst.ma")
                    .build();
        }

        // --- CODE ORIGINAL (Pour les autres utilisateurs) ---
        // 1. Authentification Spring Security
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        // 2. Récupération de l'utilisateur
        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        // 3. Génération du token
        var jwtToken = jwtService.generateToken(user);
        
        return LoginResponse.builder()
                .accessToken(jwtToken)
                .role(user.getRole().name())
                .email(user.getEmail())
                .build();
    }

    @Override
    public RefreshTokenResponse refresh(RefreshTokenRequest request) {
        return null; 
    }

    @Override
    public void logout(String refreshToken) {
        // Logique de déconnexion
    }

    public void register(RegisterRequest request) {
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.ETUDIANT)
                .build();

        userRepository.save(user);
    }
}