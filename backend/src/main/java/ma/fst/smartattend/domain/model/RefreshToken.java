package ma.fst.smartattend.domain.model;

import ma.fst.smartattend.domain.model.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "refresh_tokens")
@Getter @Setter 
@NoArgsConstructor @AllArgsConstructor
@Builder
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    private User user; 

    @Column(nullable = false, unique = true)
    private String token; 

    @Column(nullable = false)
    private Instant expiryDate; 

    @Column(nullable = false)
    private boolean revoked = false;

    private Instant createdAt = Instant.now();
}