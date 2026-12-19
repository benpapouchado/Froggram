package backend.comment;

import backend.user.*;
import backend.photo.*;
import jakarta.validation.constraints.*;

import java.util.*;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/post-comments")
public class CommentController {

    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final PhotoRepository photoRepository;

    public CommentController(CommentRepository commentRepository, UserRepository userRepository,
            PhotoRepository photoRepository) {
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.photoRepository = photoRepository;
    }

    public record SendCommentRequest(
            @NotBlank UUID commentedBy,
            @NotNull UUID postId,
            @NotNull String content) {
    }

    @PostMapping("/send-comment")
    public ResponseEntity<Comment> sendComment(@RequestBody SendCommentRequest entity) {

        User commentedBy = userRepository.findByUserId(entity.commentedBy()).orElseThrow(
                () -> new RuntimeException("User not found"));
        Photo post = photoRepository.findById(entity.postId()).orElseThrow(
                () -> new RuntimeException("Post not found"));

                Comment comment = new Comment(
                    entity.content(),
                    commentedBy,
                    post,
                    LocalDateTime.now()
                );
                
                Comment postComment = commentRepository.save(comment);

        return ResponseEntity.ok().body(postComment);
    }
}

