package backend.comment;

import backend.photo.Photo;
import java.util.*;
import java.time.LocalDateTime;
import backend.user.*;

public record CommentProjection(UUID commentId, String content, UUID commentedBy,
            UUID postId, LocalDateTime commentedAt, UUID profilePicId){}