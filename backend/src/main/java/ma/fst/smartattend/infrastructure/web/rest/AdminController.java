package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    /**
     * Route de test pour vérifier les privilèges administrateur.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        // Plus tard, tu pourras retourner ici le nombre d'étudiants présents,
        // les séances en cours, etc.
        return ResponseEntity.ok(Map.of(
            "status", "Opérationnel",
            "message", "Bienvenue dans le panneau d'administration SmartAttend"
        ));
    }
}