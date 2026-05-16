package ma.fst.smartattend.infrastructure.persistence;

import ma.fst.smartattend.domain.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface UserJpaRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email); // Utilisé par AuthService 
}


