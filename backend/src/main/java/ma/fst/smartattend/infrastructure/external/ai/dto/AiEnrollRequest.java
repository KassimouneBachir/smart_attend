package ma.fst.smartattend.infrastructure.external.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiEnrollRequest {
    private String studentId;
    private List<String> imagesBase64; // Changé de String à List<String>
}