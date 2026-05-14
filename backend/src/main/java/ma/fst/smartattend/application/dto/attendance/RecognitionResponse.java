package ma.fst.smartattend.application.dto.attendance;

import lombok.Builder;
import lombok.Data;
import java.util.UUID;

@Data
@Builder
public class RecognitionResponse {
    private boolean reconnu;        
    private UUID etudiantId;        
    private String nomComplet;      
    private double scoreConfiance;  
    private String statut;          
}