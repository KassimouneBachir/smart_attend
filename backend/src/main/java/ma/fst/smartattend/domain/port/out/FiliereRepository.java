package ma.fst.smartattend.domain.port.out;

import ma.fst.smartattend.domain.model.Filiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FiliereRepository extends JpaRepository<Filiere, UUID> {

    
    Optional<Filiere> findByCode(String code);

    
    List<Filiere> findByNiveau(String niveau);

    List<Filiere> findByAnneeAcademique(String anneeAcademique);

    boolean existsByCode(String code);
}