package ma.fst.smartattend.domain.port.out;

import ma.fst.smartattend.domain.model.AcademicModule;
import ma.fst.smartattend.domain.model.Filiere;
import ma.fst.smartattend.domain.model.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ModuleRepository extends JpaRepository<AcademicModule, UUID> {

    
    Optional<AcademicModule> findByCode(String code);

    List<AcademicModule> findByFiliere(Filiere filiere);

    List<AcademicModule> findByEnseignant(Teacher enseignant);

    List<AcademicModule> findByFiliereAndVolumeHoraireGreaterThan(Filiere filiere, int volume);

    boolean existsByCode(String code);
}