package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.attendance.RecognitionRequest;
import ma.fst.smartattend.application.dto.attendance.RecognitionResponse;
import ma.fst.smartattend.domain.port.in.MarkAttendanceUseCase;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;



@RestController
@RequestMapping("/api/v1/presences")
@RequiredArgsConstructor
public class AttendanceController {

    private final MarkAttendanceUseCase attendanceService;

    /**
     * Endpoint appelé par le capteur (ESP32/Caméra) de la salle.
     * Le CapteurChecker vérifie que le capteur est bien assigné à la salle de cette séance.
     */
    @PostMapping("/reconnaitre")
    @PreAuthorize("@capteurChecker.canMarkAttendance(#request.sessionId)")
    public ResponseEntity<RecognitionResponse> markPresence(@RequestBody RecognitionRequest request) {
        // On délègue la logique métier (IA + Persistance + WebSocket) au service
        return ResponseEntity.ok(attendanceService.markPresence(request));
    }
}