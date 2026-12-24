package backend.photo;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.*;
import java.util.*;


public interface PhotoRepository extends JpaRepository<Photo, UUID> {

    List<Photo> findAllByPostedBy_UserIdOrderByPostedAtDesc(UUID postedBy);

    Optional<Photo> findById(UUID id);

    @Query("""
            SELECT p FROM Photo p
            WHERE p.postedBy.userId = :postedBy
            OR p.postedBy.userId IN (
                SELECT f.following.userId
                FROM Follow f 
                WHERE f.follower.userId = :postedBy
                )
            ORDER BY p.postedAt DESC """)
    List<Photo> findUserFeed(@Param("postedBy") UUID postedBy);

    @Query("""
        Select p FROM Photo p
        WHERE p.postedBy.userId = :postedBy
        AND 
        p.isProfilePicture = true
        """)
        List<Photo> findFriendsProfilePicture(@Param("postedBy") UUID postedBy);
    }
