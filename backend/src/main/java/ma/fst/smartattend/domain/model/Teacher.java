package ma.fst.smartattend.domain.model;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder; 

@Entity
@Table(name = "enseignants")
@PrimaryKeyJoinColumn(name = "user_id")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder 
public class Teacher extends User {

    private String grade;
    

    private String departement;

    @Builder.Default
    @Column(name = "mfa_enabled")
    private boolean mfaEnabled = false;

    @Column(name = "mfa_secret")
    private String mfaSecret;
}