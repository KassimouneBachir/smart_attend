package ma.fst.smartattend.application.dto.admin;

import lombok.Data;

@Data
public class CreateTeacherRequest {
    private String nom;
    private String prenom;
    private String email;
    private String departement;
    private String specialite;
}