package ma.fst.smartattend.application.dto.session;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class CreateSessionRequest {
    private UUID moduleId;
    private UUID salleId;
    private UUID teacherId;
    private LocalDateTime dateDebut;
    private int dureeMinutes;
}