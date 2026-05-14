package ma.fst.smartattend.application.dto.session;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class SessionResponse {
    private UUID id;
    private String moduleNom;
    private String salleNom;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private String statut;
}