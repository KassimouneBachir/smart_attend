package ma.fst.smartattend.infrastructure.web.rest;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.session.*;
import ma.fst.smartattend.domain.port.in.ManageSessionUseCase;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final ManageSessionUseCase sessionService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ENSEIGNANT')")
    public ResponseEntity<SessionResponse> create(@RequestBody CreateSessionRequest request) {
        return ResponseEntity.ok(sessionService.createSession(request));
    }

    @PatchMapping("/{id}/open")
    @PreAuthorize("hasAnyRole('ADMIN', 'ENSEIGNANT')")
    public ResponseEntity<SessionResponse> open(@PathVariable UUID id) {
        return ResponseEntity.ok(sessionService.openSession(id));
    }

    @PatchMapping("/{id}/close")
    @PreAuthorize("hasAnyRole('ADMIN', 'ENSEIGNANT')")
    public ResponseEntity<SessionResponse> close(@PathVariable UUID id) {
        return ResponseEntity.ok(sessionService.closeSession(id));
    }

    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('ENSEIGNANT') and principal.id == #teacherId)")
    public ResponseEntity<List<SessionResponse>> getTeacherSessions(@PathVariable UUID teacherId) {
        return ResponseEntity.ok(sessionService.getTeacherSessions(teacherId));
    }
}