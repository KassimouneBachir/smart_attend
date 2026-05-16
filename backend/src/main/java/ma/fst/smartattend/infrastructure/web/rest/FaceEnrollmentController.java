package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/enrollment")
@RequiredArgsConstructor
public class FaceEnrollmentController {

    @PostMapping("/student/{studentId}")
    public ResponseEntity<String> enrollFace(
            @PathVariable UUID studentId,
            @RequestParam("file") MultipartFile file) {
        // Ici, on appellera le service pour stocker l'image dans MinIO
        // et notifier le service IA pour générer les embeddings
        return ResponseEntity.ok("Enrôlement réussi pour l'étudiant : " + studentId);
    }
}