package backend.photo;

import java.time.LocalDateTime;
import java.util.UUID;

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

    @Column(name = "caption", length = 300, nullable = true)
    private String caption;

    @Column(name = "likeCount")
    private int likeCount;

    @Column(name = "posted_by")
    private UUID postedBy;

    @Column(name = "posted_at")
    private LocalDateTime postedAt;

    @Column (name = "is_profile_picture")
    private boolean isProfilePicture;

    public Photo(){}

    public Photo(UUID photoId, String caption, int likeCount,
        UUID postedBy, LocalDateTime postedAt, boolean isProfilePicture) {
        this.photoId = photoId;
        this.caption = caption;
        this.likeCount = likeCount;
        this.postedBy = postedBy;
        this.postedAt = postedAt;
        this.isProfilePicture = isProfilePicture;
    }

    public UUID getId() {
        return photoId;
    }

    public void setId(UUID photoId) {
        this.photoId = photoId;
    }

    public String getCaption() {
        return caption;
    }

    public void setCaption(String caption) {
        this.caption = caption;
    }

    public int getLikeCount() {
        return likeCount;
    }

    public void setLikeCount(int likeCount) {
        this.likeCount = likeCount;
    }

    public UUID getPostedBy() {
        return postedBy;
    }   

    public void setPostedBy(UUID postedBy) {
        this.postedBy = postedBy;
    }

    public LocalDateTime getPostedAt() {
        return postedAt;
    }

    public void setPostedAt(LocalDateTime postedAt) {
        this.postedAt = postedAt;
    }
    
    public boolean getIsProfilePicture() {
        return isProfilePicture;
    }

    public void setIsProfilePicture(boolean isProfilePicture) {
        this.isProfilePicture = isProfilePicture;
    }
}
