package backend.comment;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import backend.photo.Photo;
import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

    @Query(value = "SELECT * FROM post_comments WHERE post_id = :postId", nativeQuery = true)
    List<Comment> findByPostId(@Param("postId") UUID postId);
}
