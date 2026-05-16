package ma.fst.smartattend.application.service;

import lombok.RequiredArgsConstructor;
import ma.fst.smartattend.domain.model.Notification;
import ma.fst.smartattend.infrastructure.persistence.NotificationJpaRepository;
import ma.fst.smartattend.infrastructure.persistence.UserJpaRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationJpaRepository notificationRepository;
    private final UserJpaRepository userRepository;

    public void createNotification(UUID userId, String content) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        Notification notification = Notification.builder()
                .user(user)
                .content(content)
                .isRead(false)
                .createdAt(Instant.now())
                .build();

        notificationRepository.save(notification);
    }
}