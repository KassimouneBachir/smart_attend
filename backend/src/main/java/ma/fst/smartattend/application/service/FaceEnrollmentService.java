package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.port.out.AiFaceRecognitionPort;
import ma.fst.smartattend.infrastructure.persistence.StudentJpaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FaceEnrollmentService {

    private final StudentJpaRepository studentRepository;
    private final AiFaceRecognitionPort aiPort;

    /**
     * Enregistre les images de référence d'un étudiant pour la biométrie.
     * Suit le contrat API 4.4 : /api/v1/biometrie/enroller
     */
    @Transactional
    public void enrollStudent(UUID studentId, List<MultipartFile> photos) {
        // 1. Vérification de l'existence
        var student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Étudiant introuvable avec l'ID : " + studentId));

        if (photos == null || photos.isEmpty()) {
            throw new IllegalArgumentException("Au moins une photo est requise pour l'enrôlement.");
        }

        // 2. Conversion des photos en Base64 pour l'envoi au service IA Python
        List<String> imagesBase64 = photos.stream().map(file -> {
            try {
                return Base64.getEncoder().encodeToString(file.getBytes());
            } catch (Exception e) {
                throw new RuntimeException("Erreur lors de la lecture des fichiers images pour l'étudiant " + studentId);
            }
        }).toList();

        // 3. Appel du port de sortie vers le micro-service IA
        // L'IA va extraire les embeddings et les stocker dans sa propre base vectorielle
        boolean success = aiPort.enrollStudent(studentId, imagesBase64);
        
        if (!success) {
            throw new RuntimeException("Échec de l'enrôlement : l'IA n'a détecté aucun visage valide.");
        }

        // 4. Mise à jour du statut biométrique de l'étudiant
        student.setBiometricEnrolled(true);
        student.setBiometricConsent(true);
        studentRepository.save(student);

        // 5. Log succès
        System.out.println("Étudiant " + studentId + " enrôlé avec succès.");
    }
}