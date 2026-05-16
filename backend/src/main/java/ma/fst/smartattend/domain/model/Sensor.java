package ma.fst.smartattend.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "capteurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sensor {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "device_token_hash", nullable = false, unique = true)
    private String deviceTokenHash;

    @Builder.Default
    @Column(nullable = false)
    private boolean actif = true;

    @UpdateTimestamp
    @Column(name = "derniere_connexion")
    private Instant derniereConnexion;
}
