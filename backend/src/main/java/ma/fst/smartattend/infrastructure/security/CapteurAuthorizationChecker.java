package ma.fst.smartattend.infrastructure.security;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.model.User;
import ma.fst.smartattend.domain.model.enums.Role;
import ma.fst.smartattend.infrastructure.persistence.SessionJpaRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component("capteurChecker")
@RequiredArgsConstructor
public class CapteurAuthorizationChecker {

    private final SessionJpaRepository sessionRepository;

    /**
     * Vérifie si l'utilisateur actuel (un capteur) est autorisé à marquer
     * une présence pour une séance spécifique à la FST.
     */
    public boolean canMarkAttendance(UUID sessionId) {
        // Récupération de l'utilisateur authentifié via le JWT
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        if (!(principal instanceof User)) {
            return false;
        }

        User currentUser = (User) principal;

        // 1. Un ADMIN a tous les droits
        if (currentUser.getRole() == Role.ADMIN) {
            return true;
        }

        // 2. Sécurité spécifique pour le CAPTEUR (le terminal de reconnaissance faciale)
        if (currentUser.getRole() == Role.CAPTEUR) {
            return sessionRepository.findById(sessionId)
                    .map(session -> {
                        // Ici, on pourra plus tard vérifier si le capteur est 
                        // physiquement assigné à la salle (session.getSalle())
                        return true; 
                    })
                    .orElse(false);
        }

        // 3. Les ENSEIGNANT et ETUDIANT ne peuvent pas marquer de présence directement
        return false;
    }
}