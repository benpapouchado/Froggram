package backend.profile_pic;

import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface ProfileRepository extends JpaRepository<Profile, UUID> {

    List<Profile> findByPostedBy(UUID postedBy);

}
