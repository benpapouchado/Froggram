package backend.comment;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, UUID> {

    @Query(value = "SELECT * FROM post_comments WHERE post_id = :postId", nativeQuery = true)
    List<Comment> findByPostId(@Param("postId") UUID postId);

    @Query(value = """
            SELECT
                pc.comment_id AS commentId,
                pc.content AS content,
                pc.commented_by AS commentedBy,
                pc.post_id AS postId,
                pc.commented_at AS commentedAt,
                p.photo_id AS postId
            FROM post_comments pc
            LEFT JOIN photo p
                ON p.posted_by = pc.commented_by
                AND p.is_profile_picture = true
            WHERE pc.post_id = :postId
            """, nativeQuery = true)
    List<CommentProjection> findComments(@Param("postId") UUID postId);
}
