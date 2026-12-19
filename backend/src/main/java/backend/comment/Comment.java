package backend.comment;

import java.time.LocalDateTime;
import java.util.UUID;
import backend.photo.*;
import backend.user.*;
import jakarta.persistence.*;

@Entity
@Table(name = "post_comments")
public class Comment {

    @Id
    @Column(name = "comment_id")
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID commentId;

    @ManyToOne
    @JoinColumn(name = "post_id")
    private Photo postId;

    @Column(name = "content", length = 50, nullable = false)
    private String content;

    @ManyToOne
    @JoinColumn(name = "commented_by")
    private User commentedBy;

    @Column(name = "commented_at")
    private LocalDateTime commentedAt;

    public Comment(UUID commentId, String content, User commentedBy,
            Photo postId, LocalDateTime commentedAt) {
        this.commentId = commentId;
        this.postId = postId;
        this.content = content;
        this.commentedBy = commentedBy;
        this.commentedAt = commentedAt;
    }

        public Comment(String content, User commentedBy,
            Photo postId, LocalDateTime commentedAt) {
        this.postId = postId;
        this.content = content;
        this.commentedBy = commentedBy;
        this.commentedAt = commentedAt;
    }

    public Comment(){}

    public UUID getCommentId(){
        return this.commentId;
    }

    public Photo getPost(){
        return this.postId;
    }

    public String getContent(){
        return this.content;
    }

    public User getCommentedBy(){
        return this.commentedBy;
    }

}