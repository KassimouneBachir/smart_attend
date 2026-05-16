package ma.fst.smartattend.application.dto.session;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionResponse {
    private UUID id;
    private String statut;
    private Instant startTime; // Doit s'appeler exactement startTime
    private Instant endTime;   // Doit s'appeler exactement endTime
}