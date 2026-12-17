package backend.like;

import java.time.LocalDateTime;
import java.util.UUID;

import backend.photo.*;
import backend.user.*;

import jakarta.persistence.*;

@Entity
@Table(name = "post_likes")
public class Like {

    @Id
    @Column(name = "like_id")
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID likeId;

    @ManyToOne
    @JoinColumn(name = "liked_by")
    private User likedBy;

    @ManyToOne
    @JoinColumn(name = "post_id")
    private Photo postId;

    @Column(name = "liked_at")
    private LocalDateTime likedAt;

    public Like(UUID likeId, User likedBy,
            Photo postId, LocalDateTime likedAt) {
        this.likeId = likeId;
        this.likedBy = likedBy;
        this.postId = postId;
        this.likedAt = LocalDateTime.now();
    }

    public Like(User likedBy, Photo postId) {
        this.likedBy = likedBy;
        this.postId = postId;
        this.likedAt = LocalDateTime.now();
    }

    public Like(){}

    public UUID getLikeId() {
        return likeId;
    }

    public User getLikedBy() {
        return likedBy;
    }

    public Photo getPostId() {
        return postId;
    }

    public LocalDateTime getLikedAt() {
        return likedAt;
    }

}
