package ma.fst.smartattend.infrastructure.external.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiRecognizeRequest {
    private String imageBase64;
    private List<UUID> allowedStudentIds; // Ajouté pour filtrer la recherche de l'IA
    private double threshold; // seuil optionnel
}