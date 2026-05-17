package ma.fst.smartattend.infrastructure.external.ai.dto;

import lombok.Data;

@Data
public class AiEnrollResponse {
    private boolean status;
    private String message;
    private String embeddingPath;
}