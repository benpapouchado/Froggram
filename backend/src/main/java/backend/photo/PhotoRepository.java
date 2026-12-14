package backend.photo;

import org.springframework.data.jpa.repository.*;
import java.util.*;


public interface PhotoRepository extends JpaRepository<Photo, UUID> {

    List<Photo> findAllByPostedByOrderByPostedAtDesc(UUID postedBy);

    Optional<Photo> findById(UUID id);

}
