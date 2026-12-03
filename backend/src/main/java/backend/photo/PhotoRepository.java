package backend.photo;

import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface PhotoRepository extends JpaRepository<Photo, UUID> {

    @Query(value = """
        SELECT photo_id
        FROM photo
        WHERE posted_by = :username
        ORDER BY posted_at DESC
        LIMIT 1
        """, nativeQuery = true)
    UUID findLatestPhotoIdByUsername(String username);

    List<Photo> findAllByPostedByOrderByPostedAtDesc(UUID postedBy);

}
