package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.attendance.RecognitionRequest;
import ma.fst.smartattend.application.dto.attendance.RecognitionResponse;
import ma.fst.smartattend.domain.model.Attendance;
import ma.fst.smartattend.domain.model.CourseSession;
import ma.fst.smartattend.domain.model.Student;
import ma.fst.smartattend.domain.model.enums.AttendanceMethod;
import ma.fst.smartattend.domain.model.enums.AttendanceStatus;
import ma.fst.smartattend.domain.port.in.MarkAttendanceUseCase;
import ma.fst.smartattend.domain.port.out.AiFaceRecognitionPort;
import ma.fst.smartattend.infrastructure.persistence.*;
import org.springframework.messaging.simp.SimpMessagingTemplate; // Ajouté
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService implements MarkAttendanceUseCase {

    private final AttendanceJpaRepository attendanceRepository;
    private final StudentJpaRepository studentRepository;
    private final SessionJpaRepository sessionRepository;
    private final AiFaceRecognitionPort aiPort;
    private final SimpMessagingTemplate messagingTemplate; // Injecté pour le temps réel

    @Override
    @Transactional
    public RecognitionResponse markPresence(RecognitionRequest request) {
        
        // 1. Récupération de la session
        CourseSession session = sessionRepository.findById(request.getSessionId())
                .orElseThrow(() -> new RuntimeException("Séance introuvable"));

        // 2. Récupération des IDs autorisés pour filtrer l'IA
        UUID filiereId = session.getModule().getFiliere().getId();
        List<UUID> allowedIds = studentRepository.findByFiliereId(filiereId)
                .stream()
                .map(Student::getId)
                .collect(Collectors.toList());

        // 3. Appel de l'IA
        UUID recognizedStudentId = aiPort.recognize(request.getImageBase64(), allowedIds);

        if (recognizedStudentId == null) {
            return RecognitionResponse.builder()
                    .success(false)
                    .message("Visage non reconnu")
                    .build();
        }

        // 4. Récupération de l'étudiant
        Student student = studentRepository.findById(recognizedStudentId)
                .orElseThrow(() -> new RuntimeException("Étudiant absent de la base"));

        // 5. Gestion des doublons
        if (attendanceRepository.existsByStudentIdAndSessionId(student.getId(), session.getId())) {
            return RecognitionResponse.builder()
                    .success(true)
                    .message("Déjà présent")
                    .studentName(student.getPrenom() + " " + student.getNom())
                    .build();
        }

        // 6. Enregistrement en base
        Attendance attendance = Attendance.builder()
                .session(session)
                .student(student)
                .methode(AttendanceMethod.FACE_RECOGNITION)
                .statut(AttendanceStatus.PRESENT)
                .confianceScore(0.95)
                .build();

        attendanceRepository.save(attendance);

        // --- 7. NOTIFICATION WEBSOCKET (CONTRAT 4.7) ---
        // On envoie les infos au topic spécifique de cette séance
        String destination = "/topic/seances/" + session.getId();
        
        RecognitionResponse wsMessage = RecognitionResponse.builder()
                .success(true)
                .message("PRESENCE_ENREGISTREE") // Type de message pour le front
                .studentId(student.getId())
                .studentName(student.getPrenom() + " " + student.getNom())
                .score(0.95)
                .timestamp(Instant.now().toString())
                .build();

        messagingTemplate.convertAndSend(destination, wsMessage);
        // -----------------------------------------------

        return wsMessage;
    }
}