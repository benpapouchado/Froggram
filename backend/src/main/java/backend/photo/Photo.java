package backend.photo;

import java.time.LocalDateTime;
import java.util.UUID;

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
    private UUID photoId;

    @Column(name = "photo_url", nullable = false, columnDefinition = "TEXT")
    private String photoUrl;

    @Column(name = "thumbnail_url", nullable = false, columnDefinition = "TEXT")
    private String thumbnailUrl;

    @Column(name = "caption", length = 300, nullable = true)
    private String caption;

    @Column(name = "likeCount")
    private int likeCount;

    @Column(name = "posted_by")
    private UUID postedBy;

    @Column(name = "posted_at")
    private LocalDateTime postedAt;

    public Photo(){}

    public Photo(UUID photoId, String photoUrl, String thumbnailUrl, String caption,
            int likeCount, UUID postedBy, LocalDateTime postedAt) {
        this.photoId = photoId;
        this.photoUrl = photoUrl;
        this.thumbnailUrl = thumbnailUrl;
        this.caption = caption;
        this.likeCount = likeCount;
        this.postedBy = postedBy;
        this.postedAt = postedAt;
    }

}
