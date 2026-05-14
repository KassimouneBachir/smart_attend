package ma.fst.smartattend.application.dto.admin;

import lombok.Data;
import java.util.UUID;

@Data
public class CreateStudentRequest {
    private String nom;
    private String prenom;
    private String email;
    private String apogee; 
    private UUID filiereId;
}