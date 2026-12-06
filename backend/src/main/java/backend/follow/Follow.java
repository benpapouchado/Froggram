package backend.follow;

import java.util.UUID;
import backend.user.User;

import jakarta.persistence.*;

@Entity
@Table(name = "follow")
public class Follow {

    @Id
    private FollowId id;

    @ManyToOne
    @MapsId("followerId")
    @JoinColumn(name = "follower_id")
    private User follower;

    @ManyToOne
    @MapsId("followingId")
    @JoinColumn(name = "following_id")
    private User following;

    private Follow(User follower, User followee) {
        this.follower = follower;
        this.following = followee;
    }

    public UUID getFollowerId() {
        return id.getFollowerId();
    }

    public UUID getFolloweeId() {
        return id.getFollowingId();
    }

}