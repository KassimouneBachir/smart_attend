package ma.fst.smartattend.application.dto.admin;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminStatsResponse {
    private long totalEtudiants;
    private long totalEnseignants;
    private long seancesAujourdhui;
    private double tauxPresenceGlobal; 
}