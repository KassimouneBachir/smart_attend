package ma.fst.smartattend.domain.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "etudiants")
@PrimaryKeyJoinColumn(name = "user_id")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student extends User {

    @Column(nullable = false, unique = true)
    private String cne;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;

    @Column(name = "embedding_path")
    private String embeddingPath;

    @Column(name = "enrollment_date")
    private LocalDate enrollmentDate;

    @Column(name = "biometric_enrolled")
    private boolean biometricEnrolled = false;

    @Column(name = "biometric_consent")
    private boolean biometricConsent = false;
}
