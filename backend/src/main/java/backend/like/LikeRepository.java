package backend.like;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import backend.photo.Photo;


public interface LikeRepository extends JpaRepository<Like, UUID>{
    List<Like> findByPostId(Photo postId);
}
