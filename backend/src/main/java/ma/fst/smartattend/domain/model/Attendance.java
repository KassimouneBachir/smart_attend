package ma.fst.smartattend.domain.model;

import jakarta.persistence.*;
import lombok.*;
import ma.fst.smartattend.domain.model.enums.AttendanceMethod;
import ma.fst.smartattend.domain.model.enums.AttendanceStatus;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "presences",
    uniqueConstraints = @UniqueConstraint(columnNames = {"seance_id", "etudiant_id"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attendance {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seance_id", nullable = false)
    private CourseSession session;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "etudiant_id", nullable = false)
    private Student student;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant timestamp;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AttendanceMethod methode;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AttendanceStatus statut = AttendanceStatus.PRESENT;

    @Column(name = "confiance_score")
    private Double confianceScore;

    @Column(name = "teacher_note")
    private String teacherNote;
}
