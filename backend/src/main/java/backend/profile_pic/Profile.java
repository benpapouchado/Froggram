package backend.profile_pic;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "profile-pic")
public class Profile {

    @Id
    @Column(name = "profile_pic_id")
    private UUID profilePicId;

    @Column(name = "caption", length = 300, nullable = true)
    private String caption;    

    @Column(name = "posted_by")
    private UUID postedBy;

    @Column(name = "posted_at")
    private LocalDateTime postedAt;

    public Profile(){}

    public Profile(UUID profilePicId, String caption, UUID postedBy, LocalDateTime postedAt) {
        this.profilePicId = profilePicId;
        this.caption = caption;
        this.postedBy = postedBy;
        this.postedAt = postedAt;
    }

    public UUID getProfilePicId() {
        return profilePicId;
    }

    public void setProfilePicId(UUID profilePicId) {
        this.profilePicId = profilePicId;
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
    
}
