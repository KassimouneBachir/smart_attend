package ma.fst.smartattend.infrastructure.external.ai.dto;

import lombok.Data;

@Data
public class AiRecognizeResponse {
    private boolean success;
    private String studentId;   // L'ID reconnu par l'IA
    private double confidence;  // Score de certitude (ex: 0.98)
    private String error;
}