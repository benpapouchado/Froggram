package backend.photo;

import java.util.UUID;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "photo")
public class Photo {

    @Id
    @Column(name = "photo_id")
    private String photoId;

    @Column(name = "photo_url", nullable = false)
    private String photoUrl;

    @Column(name = "thumbnail_url", nullable = false)
    private String thumbnailUrl;

    @Column(name = "caption", length = 50, nullable = true)
    private String caption;

    @Column(name = "likeCount")
    private int likeCount;

    @Column(name = "posted_by")
    private String postedBy;

    @CreationTimestamp
    @Column(name = "posted_at")
    private LocalDateTime postedAt;

    public Photo(String photoId, String photoUrl, String thumbnailUrl, String caption,
            int likeCount, String postedBy, LocalDateTime postedAt) {
        this.photoId = photoId;
        this.photoUrl = photoUrl;
        this.caption = caption;
        this.likeCount = likeCount;
        this.postedBy = postedBy;
        this.postedAt = postedAt;
    }

}
