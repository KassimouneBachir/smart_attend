package ma.fst.smartattend.application.dto.attendance;

import lombok.Builder;
import lombok.Data;
import java.util.UUID;

@Data
@Builder
public class RecognitionResponse {
    private boolean success;        
    private UUID studentId;        
    private String studentName;      
    private double score;  
    private String statut;
    private String timestamp;
    private String message;      
}