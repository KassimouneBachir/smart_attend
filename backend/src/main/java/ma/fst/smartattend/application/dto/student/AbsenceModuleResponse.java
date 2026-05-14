package ma.fst.smartattend.application.dto.student;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AbsenceModuleResponse {
    private String moduleNom;
    private int nombreAbsences;
    private double tauxAbsence; 
    private boolean seuilAlerteAtteint; 
}