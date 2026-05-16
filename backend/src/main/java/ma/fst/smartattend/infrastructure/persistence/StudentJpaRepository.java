package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentJpaRepository extends JpaRepository<Student, UUID> {
    // Pour retrouver un étudiant par son code Apogée
    Optional<Student> findByApogee(String apogee);
    
    // Pour lister les étudiants d'une filière spécifique
    List<Student> findByFiliereId(UUID filiereId);
}