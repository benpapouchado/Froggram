package backend.like;

import java.util.*;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpStatus;
import backend.photo.Photo;
import backend.photo.PhotoRepository;
import backend.user.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/post-likes")
public class LikeController {

    private final LikeRepository likeRepository;
    private final UserRepository userRepository;
    private final PhotoRepository photoRepository;

    public LikeController(LikeRepository likeRepository, UserRepository userRepository, PhotoRepository photoRepository) {
        this.likeRepository = likeRepository;
        this.userRepository = userRepository;
        this.photoRepository = photoRepository;
    }

    public record LikePostRequest(
            @NotNull UUID likedBy,
            @NotNull UUID postId) {
    };

    public record LikePostResponse(
            @NotBlank UUID likeId,
            @NotBlank UUID likedBy,
            @NotBlank UUID postId,
            @NotBlank LocalDateTime likedAt) {
    };

    @PostMapping("/send-like")
    public ResponseEntity<Like> likePost(@RequestBody LikePostRequest entity) {

        User likedBy = userRepository.findByUserId(entity.likedBy()).orElseThrow(
            () -> new RuntimeException("User not found"));
        Photo post = photoRepository.findById(entity.postId()).orElseThrow(
            () -> new RuntimeException("Post not found")
        );

        Like like = new Like(likedBy, post);
        Like response = likeRepository.save(like);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/unlike-post")
    public ResponseEntity<Like> unlikePost(@RequestBody LikePostRequest entity) {

        User likedBy = userRepository.findByUserId(entity.likedBy()).orElseThrow(
            () -> new RuntimeException("User not found"));
        Photo post = photoRepository.findById(entity.postId()).orElseThrow(
            () -> new RuntimeException("Post not found")
        );

        Like like = new Like(likedBy, post);
        Like response = likeRepository.save(like);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

}
