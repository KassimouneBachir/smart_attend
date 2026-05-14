package ma.fst.smartattend.application.dto.student;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class NotificationResponse {
    private UUID id;
    private String message;
    private LocalDateTime dateEnvoi;
    private boolean lue;
}