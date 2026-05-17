package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.service.FaceEnrollmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/enrollment")
@RequiredArgsConstructor
public class FaceEnrollmentController {

    private final FaceEnrollmentService faceEnrollmentService;

    @PostMapping("/student/{studentId}")
    public ResponseEntity<String> enrollFace(
            @PathVariable UUID studentId,
            @RequestParam("photos") List<MultipartFile> photos) {

        faceEnrollmentService.enrollStudent(studentId, photos);

        return ResponseEntity.ok("Enrôlement réussi pour l'étudiant : " + studentId);
    }
}