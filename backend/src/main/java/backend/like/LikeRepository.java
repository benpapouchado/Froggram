package backend.like;

import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import backend.photo.Photo;
import java.util.UUID;

public interface LikeRepository extends JpaRepository<Like, UUID> {
    List<Like> findByPostId(Photo postId);

    @Modifying
    @Transactional
    @Query("""
            DELETE FROM Like l
            WHERE l.likeId = :likeId
            """)
    int deleteByLikeId(@Param("likeId") UUID likeId);

}
