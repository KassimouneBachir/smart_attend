package ma.fst.smartattend.infrastructure.web.ws;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.application.dto.attendance.RecognitionResponse;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AttendanceEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void publishAttendance(String sessionId, RecognitionResponse response) {
        // Envoie le message sur le topic spécifique à la séance
        messagingTemplate.convertAndSend("/topic/attendance/" + sessionId, response);
    }
}