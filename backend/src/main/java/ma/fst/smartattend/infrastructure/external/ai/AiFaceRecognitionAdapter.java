package ma.fst.smartattend.infrastructure.external.ai;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.port.out.AiFaceRecognitionPort;
import ma.fst.smartattend.infrastructure.external.ai.dto.*;
import ma.fst.smartattend.infrastructure.config.AppProperties;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class AiFaceRecognitionAdapter implements AiFaceRecognitionPort {

    private final RestTemplate restTemplate;
    private final AppProperties appProperties;

    private String getAiServiceUrl() {
        // Use the configured URL from AppProperties.ai.serviceUrl
        return appProperties.getAi().getServiceUrl();
    }

    @Override
    public RecognitionResult recognize(String imageBase64, List<UUID> studentIds, double threshold) {
        AiRecognizeRequest request = AiRecognizeRequest.builder()
                .imageBase64(imageBase64)
                .allowedStudentIds(studentIds)
                .threshold(threshold)
                .build();

        AiRecognizeResponse response = restTemplate.postForObject(
                getAiServiceUrl() + "/recognize", request, AiRecognizeResponse.class);

        if (response != null && response.isSuccess() && response.getStudentId() != null) {
            try {
                UUID id = UUID.fromString(response.getStudentId());
                return new RecognitionResult(id, response.getConfidence(), true);
            } catch (Exception e) {
                return new RecognitionResult(null, response.getConfidence(), false);
            }
        }

        return new RecognitionResult(null, response != null ? response.getConfidence() : 0.0, false);
    }

    @Override
    public boolean enrollStudent(UUID studentId, List<String> imagesBase64) {
        AiEnrollRequest request = AiEnrollRequest.builder()
                .studentId(studentId.toString())
                .imagesBase64(imagesBase64)
                .build();

        AiEnrollResponse response = restTemplate.postForObject(
                getAiServiceUrl() + "/enroll", request, AiEnrollResponse.class);

        return response != null && response.isStatus();
    }

    @Override
    public void deleteEmbedding(UUID studentId) {
        restTemplate.delete(getAiServiceUrl() + "/embeddings/" + studentId);
    }
}