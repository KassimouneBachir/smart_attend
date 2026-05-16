package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.Room; // Vérifie si ton entité s'appelle Room ou Salle
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface SalleJpaRepository extends JpaRepository<Room, UUID> {
}