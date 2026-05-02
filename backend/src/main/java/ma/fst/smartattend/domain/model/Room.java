package ma.fst.smartattend.domain.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "salles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String nom;

    private String batiment;

    private int capacite;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "capteur_id")
    private Sensor capteur;
}
