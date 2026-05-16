package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.Filiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface FiliereJpaRepository extends JpaRepository<Filiere, UUID> {
    // Utile pour vérifier si une filière existe par son code (ex: SIT)
    java.util.Optional<Filiere> findByCode(String code);
}