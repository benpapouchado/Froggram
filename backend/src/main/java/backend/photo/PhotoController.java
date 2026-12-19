package backend.photo;

import backend.like.*;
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

        public PhotoController(S3Service s3Service, PhotoRepository photoRepository,
                LikeService likeService, CommentService commentService) {
                this.s3Service = s3Service;
                this.photoRepository = photoRepository;
                this.likeService = likeService;
                this.commentService = commentService;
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
                        @NotBlank List<Comment> comments,
                        @NotBlank UUID postedBy,
                        @NotBlank LocalDateTime postedAt,
                        @NotBlank boolean isProfilePicture) {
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

                Photo photo = new Photo(
                                UUID.fromString(entity.id),
                                entity.caption,
                                UUID.fromString(entity.postedBy),
                                LocalDateTime.now(),
                                entity.isProfilePicture);

                photoRepository.save(photo);

                return ResponseEntity.ok().build();
        }

        @PostMapping("/generate-pre-signed-url-to-retrieve-photo")
        public ResponseEntity<List<PhotoResponse>> generatePreSignedUrlToRetrieve(@RequestBody FetchPhotoById entity) {
                List<Photo> latestPhotos = photoRepository.findAllByPostedByOrderByPostedAtDesc(entity.userId);
                List<PhotoResponse> photoResponses = new ArrayList<>();

                for (Photo photo : latestPhotos) {
                        String originalUrl = s3Service.generateUrl(entity.userId, HttpMethod.GET, photo.getId(),
                                        "original");
                        String thumbnailUrl = s3Service.generateUrl(entity.userId, HttpMethod.GET, photo.getId(),
                                        "thumbnail");
                        List<Like> likes = likeService.listOfLikes(photo);
                        List<Comment> comments = commentService.listOfComments(photo);

                        photoResponses.add(new PhotoResponse(
                                        photo.getId(),
                                        originalUrl,
                                        thumbnailUrl,
                                        photo.getCaption(),
                                        likes,
                                        comments,
                                        photo.getPostedBy(),
                                        photo.getPostedAt(),
                                        photo.getIsProfilePicture()));
                }

                return ResponseEntity.ok().body(photoResponses);
        }
}
