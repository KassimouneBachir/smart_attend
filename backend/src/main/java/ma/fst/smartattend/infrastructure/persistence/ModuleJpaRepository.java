package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.AcademicModule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ModuleJpaRepository extends JpaRepository<AcademicModule, UUID> {
}