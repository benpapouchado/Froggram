package backend.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;


public interface UserRepository extends JpaRepository<User, UUID> {

    List<User> findByUsername(String username);

    Optional<User> findByUserId(UUID userId);
}
