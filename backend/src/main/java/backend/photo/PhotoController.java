package backend.photo;

import backend.like.*;
import backend.user.*;
import backend.comment.*;
import java.util.*;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.amazonaws.HttpMethod;

import backend.S3.S3Service;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/photo")
public class PhotoController {

        private final S3Service s3Service;
        private final PhotoRepository photoRepository;
        private final LikeService likeService;
        private final CommentService commentService;
        private final UserRepository userRepository;

        public PhotoController(S3Service s3Service, PhotoRepository photoRepository,
                        LikeService likeService, CommentService commentService, UserRepository userRepository) {
                this.s3Service = s3Service;
                this.photoRepository = photoRepository;
                this.likeService = likeService;
                this.commentService = commentService;
                this.userRepository = userRepository;
        }

        public record UserIdToS3Url(
                        @NotBlank UUID userId,
                        @NotBlank boolean isProfilePicture) {
        }

        public record S3PreSignedUrlResponse(
                        @NotBlank String originalUrl,
                        @NotBlank String thumbnailUrl,
                        @NotBlank UUID id) {
        }

        public record UploadToS3(
                        @NotBlank String id,
                        @NotBlank String caption,
                        @NotBlank String postedBy,
                        @NotBlank boolean isProfilePicture) {
        }

        public record FetchPhotoById(
                        @NotBlank String username,
                        @NotBlank UUID userId,
                        @NotBlank UUID photoId,
                        @NotBlank boolean isProfilePicture) {
        }

        public record PhotoResponse(
                        @NotBlank UUID photoId,
                        @NotBlank String originalUrl,
                        @NotBlank String thumbnailUrl,
                        @NotBlank String caption,
                        @NotBlank List<Like> likes,
                        @NotBlank List<CommentsProfile> comments,
                        @NotBlank UUID postedBy,
                        @NotBlank LocalDateTime postedAt,
                        @NotBlank boolean isProfilePicture) {
        }

        public record FriendsProfile(
                        @NotBlank UUID userId,
                        @NotBlank String username,
                        String profilePicUrl) {
        }

        public record CommentsProfile(
                        @NotBlank UUID commentId,
                        @NotBlank String content,
                        @NotBlank User commentedBy,
                        @NotBlank UUID postId,
                        @NotBlank LocalDateTime commentedAt,
                        String profilePicUrl) {
        }

        public record Feed(
                        @NotBlank UUID photoId,
                        @NotBlank String originalUrl,
                        @NotBlank String caption,
                        @NotBlank List<Like> likes,
                        @NotBlank List<CommentsProfile> comments,
                        @NotBlank FriendsProfile postedBy,
                        @NotBlank LocalDateTime postedAt) {
        }

        @PostMapping("/generate-pre-signed-url-to-upload")
        public ResponseEntity<S3PreSignedUrlResponse> generatePreSignedUrl(@RequestBody UserIdToS3Url entity) {
                UUID id = UUID.randomUUID();

                String originalUrl = s3Service.generateUrl(entity.userId, HttpMethod.PUT, id, "original");
                String thumbnailUrl = s3Service.generateUrl(entity.userId, HttpMethod.PUT, id, "thumbnail");

                return ResponseEntity.ok().body(new S3PreSignedUrlResponse(originalUrl, thumbnailUrl, id));
        }

        @PostMapping("/save-post-to-database")
        public ResponseEntity<Void> uploadToS3(@RequestBody UploadToS3 entity) {
                User user = userRepository.findByUserId(UUID.fromString(entity.postedBy))
                                .orElseThrow(() -> new RuntimeException("User not found"));

                Photo photo = new Photo(
                                UUID.fromString(entity.id),
                                entity.caption,
                                user,
                                LocalDateTime.now(),
                                entity.isProfilePicture);

                photoRepository.save(photo);

                return ResponseEntity.ok().build();
        }

        @GetMapping("/fetch-user-posts/{userId}")
        public ResponseEntity<List<PhotoResponse>> fetchUserPosts(@PathVariable UUID userId) {
                List<Photo> latestPhotos = photoRepository.findAllByPostedBy_UserIdOrderByPostedAtDesc(userId);
                List<PhotoResponse> photoResponses = new ArrayList<>();

                for (Photo photo : latestPhotos) {
                        String originalUrl = s3Service.generateUrl(userId, HttpMethod.GET, photo.getId(),
                                        "original");
                        String thumbnailUrl = s3Service.generateUrl(userId, HttpMethod.GET, photo.getId(),
                                        "thumbnail");
                        List<Like> likes = likeService.listOfLikes(photo);
                        List<CommentProjection> commentsObject = commentService.listOfComments(photo);

                        List<CommentsProfile> comments = new ArrayList<>();

                        for (CommentProjection comment : commentsObject) {
                                User commentUser = userRepository.findByUserId(comment.commentedBy())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                                String profilePicUrl = comment.profilePicId() != null
                                                ? s3Service.generateUrl(comment.commentedBy(), HttpMethod.GET,
                                                                comment.profilePicId(), "thumbnail")
                                                : "";

                                comments.add(new CommentsProfile(
                                                comment.commentId(),
                                                comment.content(),
                                                commentUser,
                                                comment.postId(),
                                                comment.commentedAt(),
                                                profilePicUrl));
                        }

                        photoResponses.add(new PhotoResponse(
                                        photo.getId(),
                                        originalUrl,
                                        thumbnailUrl,
                                        photo.getCaption(),
                                        likes,
                                        comments,
                                        photo.getPostedBy().getUserId(),
                                        photo.getPostedAt(),
                                        photo.getIsProfilePicture()));
                }

                return ResponseEntity.ok().body(photoResponses);
        }

        @GetMapping("/feed/{userID}")
        public ResponseEntity<List<Feed>> userFeed(@PathVariable String userID) {
                UUID userIdUuid = UUID.fromString(userID);
                List<Photo> photos = photoRepository.findUserFeed(userIdUuid);
                List<Feed> feed = new ArrayList<>();

                for (Photo photo : photos) {
                        String originalUrl = s3Service.generateUrl(photo.getPostedBy().getUserId(), HttpMethod.GET,
                                        photo.getId(),
                                        "original");
                        List<Like> likes = likeService.listOfLikes(photo);

                        String thumbnailUrl = "";
                        List<Photo> profileThumbnail = photoRepository
                                        .findFriendsProfilePicture(photo.getPostedBy().getUserId());

                        if (profileThumbnail.size() > 0) {
                                Photo profilePic = profileThumbnail.get(0);
                                thumbnailUrl = s3Service.generateUrl(profilePic.getPostedBy().getUserId(),
                                                HttpMethod.GET, profilePic.getId(),
                                                "thumbnail");
                        }

                        List<CommentProjection> commentsObject = commentService.listOfComments(photo);

                        List<CommentsProfile> comments = new ArrayList<>();

                        for (CommentProjection comment : commentsObject) {

                                User commentUser = userRepository.findByUserId(comment.commentedBy())
                                .orElseThrow(() -> new RuntimeException("User not found"));

                                String profilePicUrl = comment.profilePicId() != null
                                                ? s3Service.generateUrl(comment.commentedBy(), HttpMethod.GET,
                                                                comment.profilePicId(), "thumbnail")
                                                : "";

                                comments.add(new CommentsProfile(
                                                comment.commentId(),
                                                comment.content(),
                                                commentUser,
                                                comment.postId(),
                                                comment.commentedAt(),
                                                profilePicUrl));
                        }

                        feed.add(new Feed(
                                        photo.getId(),
                                        originalUrl,
                                        photo.getCaption(),
                                        likes,
                                        comments,
                                        new FriendsProfile(
                                                        photo.getPostedBy().getUserId(),
                                                        photo.getPostedBy().getUsername(),
                                                        thumbnailUrl),
                                        photo.getPostedAt()));
                }

                return ResponseEntity.ok().body(feed);
        }

}
