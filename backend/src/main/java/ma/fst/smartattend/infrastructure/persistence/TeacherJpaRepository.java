package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface TeacherJpaRepository extends JpaRepository<Teacher, UUID> {
    
    /**
     * Permet de retrouver un enseignant par son email (hérité de User)
     */
    Optional<Teacher> findByEmail(String email);

    /**
     * Permet de vérifier si un enseignant appartient à un département spécifique
     */
    java.util.List<Teacher> findByDepartement(String departement);
}