package ma.fst.smartattend.application.dto.attendance;

import lombok.Data;
import java.util.UUID;

@Data
public class RecognitionRequest {
    private String imageBase64; 
    private UUID seanceId;      
    private String deviceId;    
}
