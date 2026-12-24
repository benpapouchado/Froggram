package backend.comment;

import java.util.*;
import java.time.LocalDateTime;

public record CommentProjection(UUID commentId, String content, UUID commentedBy,
            UUID postId, LocalDateTime commentedAt, UUID profilePicId){}