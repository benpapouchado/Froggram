package backend.follow;

import java.io.Serializable;
import java.util.UUID;
import jakarta.persistence.Embeddable;

@Embeddable
public class FollowId implements Serializable {

    private UUID followerId;

    private UUID followingId;

    // equals() and hashCode()

    public UUID getFollowerId() {
        return followerId;
    }

    public UUID getFollowingId() {
        return followingId;
    }
    
}