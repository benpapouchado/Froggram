package backend.follow;

import backend.user.User;
import java.util.*;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.amazonaws.HttpMethod;

import backend.S3.S3Service;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/follow")
public class FollowController {

    private final FollowRepository followRepository;

    public FollowController(FollowRepository followRepository) {
        this.followRepository = followRepository;
    }

    public record FollowConnectionsResponse(
            @NotBlank List<User> following,
            @NotBlank List<User> followers) {
    }

    @GetMapping("/connections/{userId}")
    public ResponseEntity<FollowConnectionsResponse> getFollowConnections(@PathVariable UUID userId) {
        List<User> followingList = followRepository.findByFollowerId(userId);
        List<User> followersList = followRepository.findByFollowingId(userId);

        FollowConnectionsResponse response = new FollowConnectionsResponse(
                followingList,
                followersList
        );
        return ResponseEntity.ok(response);
    }



}
