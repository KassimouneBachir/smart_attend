package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NotificationJpaRepository extends JpaRepository<Notification, UUID> {
    // Pour afficher les notifications d'un utilisateur (étudiant ou enseignant)
    List<Notification> findByUserIdOrderByCreatedAtDesc(UUID userId);
}