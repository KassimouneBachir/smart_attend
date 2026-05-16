package ma.fst.smartattend.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Getter 
@Setter 
@NoArgsConstructor
@AllArgsConstructor // Pratique pour le testing
@Builder // Utile pour créer des notifications rapidement dans ton code
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String content;

    @Builder.Default
    @Column(nullable = false)
    private boolean isRead = false; // "isRead" est plus explicite pour un boolean

    @CreationTimestamp // Automatise la date à la création en base
    @Column(updatable = false, nullable = false)
    private Instant createdAt;
}