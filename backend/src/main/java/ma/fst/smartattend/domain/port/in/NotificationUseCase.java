package ma.fst.smartattend.domain.port.in;

import ma.fst.smartattend.application.dto.student.NotificationResponse;
import java.util.List;
import java.util.UUID;

public interface NotificationUseCase {
    List<NotificationResponse> getUnreadNotifications(UUID userId);
    void markAsRead(UUID notificationId);
    void checkAndNotifyAbsenceThreshold(UUID studentId, UUID moduleId);
}