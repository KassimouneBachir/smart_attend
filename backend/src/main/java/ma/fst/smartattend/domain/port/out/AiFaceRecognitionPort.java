package ma.fst.smartattend.domain.port.out;

import java.util.List;
import java.util.UUID;

public interface AiFaceRecognitionPort {

    RecognitionResult recognize(String imageBase64, List<UUID> studentIds, double threshold);

    boolean enrollStudent(UUID studentId, List<String> photosBase64);

    void deleteEmbedding(UUID studentId);

    record RecognitionResult(UUID studentId, double score, boolean recognized) {}
}
