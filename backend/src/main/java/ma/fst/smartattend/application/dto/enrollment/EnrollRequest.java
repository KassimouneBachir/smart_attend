package ma.fst.smartattend.application.dto.enrollment;

import lombok.Data;
import java.util.List;
import java.util.UUID;

@Data
public class EnrollRequest {
    private UUID studentId;           
    private List<String> photosBase64; 
}