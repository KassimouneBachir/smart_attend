package ma.fst.smartattend.infrastructure.external.ai;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.port.out.AiFaceRecognitionPort;
import ma.fst.smartattend.infrastructure.external.ai.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class AiFaceRecognitionAdapter implements AiFaceRecognitionPort {

    private final RestTemplate restTemplate;

    @Value("${app.ai-service.url}")
    private String aiServiceUrl;

    @Override
    public UUID recognize(String imageBase64, List<UUID> studentIds) {
        // On envoie l'image et la liste des IDs autorisés pour limiter la recherche de l'IA
        AiRecognizeRequest request = AiRecognizeRequest.builder()
                .imageBase64(imageBase64)
                .allowedStudentIds(studentIds) 
                .build();

        AiRecognizeResponse response = restTemplate.postForObject(
                aiServiceUrl + "/recognize", request, AiRecognizeResponse.class);

        if (response != null && response.isSuccess() && response.getStudentId() != null) {
            return UUID.fromString(response.getStudentId());
        }
        return null;
    }

    @Override
    public boolean enrollStudent(UUID studentId, List<String> imagesBase64) {
        AiEnrollRequest request = AiEnrollRequest.builder()
                .studentId(studentId.toString())
                .imagesBase64(imagesBase64) // On envoie plusieurs photos pour plus de précision
                .build();

        AiEnrollResponse response = restTemplate.postForObject(
                aiServiceUrl + "/enroll", request, AiEnrollResponse.class);

        return response != null && response.isStatus();
    }

    @Override
    public void deleteEmbedding(UUID studentId) {
        restTemplate.delete(aiServiceUrl + "/embeddings/" + studentId);
    }
}