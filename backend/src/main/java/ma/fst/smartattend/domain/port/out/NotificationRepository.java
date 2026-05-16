package ma.fst.smartattend.domain.port.out;

import ma.fst.smartattend.domain.model.Notification;
import ma.fst.smartattend.domain.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    
    // On ajoute "Is" devant "Read" pour correspondre au champ 'isRead' de l'entité
    List<Notification> findByUserAndIsReadFalseOrderByCreatedAtDesc(User user);

    long countByUserAndIsReadFalse(User user);
}