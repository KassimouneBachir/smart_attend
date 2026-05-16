package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
public class StudentController {

    /**
     * Route permettant à un étudiant de voir son résumé de présence.
     * @PreAuthorize garantit que l'étudiant ne consulte que ses propres données.
     */
    @GetMapping("/{id}/summary")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('ETUDIANT') and principal.id == #id)")
    public ResponseEntity<Map<String, Object>> getStudentSummary(@PathVariable UUID id) {
        return ResponseEntity.ok(Map.of(
            "studentId", id,
            "absences", 0, // À lier avec ton service de statistiques plus tard
            "message", "Profil étudiant chargé avec succès"
        ));
    }
}