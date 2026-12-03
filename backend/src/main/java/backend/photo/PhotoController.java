package backend.photo;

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

    public PhotoController(S3Service s3Service, PhotoRepository photoRepository) {
        this.s3Service = s3Service;
        this.photoRepository = photoRepository;
    }

    public record UsernameToS3Url(
            @NotBlank String username) {
    }

    public record S3PreSignedUrlResponse(
            @NotBlank String originalUrl,
            @NotBlank String thumbnailUrl,
            @NotBlank UUID id) {
    }

    public record UploadToS3(
            @NotBlank String id,
            @NotBlank String caption,
            @NotBlank String postedBy) {
    }

    public record FetchPhotoById(
            @NotBlank String username,
            @NotBlank UUID userId,
            @NotBlank UUID photoId) {
    }

    public record PhotoResponse(
            @NotBlank UUID photoId,
            @NotBlank String originalUrl,
            @NotBlank String thumbnailUrl,
            @NotBlank String caption,
            @NotBlank int likeCount,
            @NotBlank UUID postedBy,
            @NotBlank LocalDateTime postedAt) {
    }

    @PostMapping("/generate-pre-signed-url-to-upload")
    public ResponseEntity<S3PreSignedUrlResponse> generatePreSignedUrl(@RequestBody UsernameToS3Url entity) {
        UUID id = UUID.randomUUID();

        String originalUrl = s3Service.generateUrl(entity.username, HttpMethod.PUT, id, "original");
        String thumbnailUrl = s3Service.generateUrl(entity.username, HttpMethod.PUT, id, "thumbnail");

        return ResponseEntity.ok().body(new S3PreSignedUrlResponse(originalUrl, thumbnailUrl, id));
    }

    @PostMapping("/save-post-to-database")
    public ResponseEntity<Void> uploadToS3(@RequestBody UploadToS3 entity) {

        Photo photo = new Photo(
            UUID.fromString(entity.id),
            entity.caption,
            0,
            UUID.fromString(entity.postedBy),
            LocalDateTime.now());

            photoRepository.save(photo);
            
        return ResponseEntity.ok().build();
    }

    @PostMapping("/generate-pre-signed-url-to-retrieve-photo")
    public ResponseEntity<List<PhotoResponse>> generatePreSignedUrlToRetrieve(@RequestBody FetchPhotoById entity) {
        List<Photo> latestPhotos = photoRepository.findAllByPostedByOrderByPostedAtDesc(entity.userId);
        List<PhotoResponse> photoResponses = new ArrayList<>();

        for (Photo photo : latestPhotos) {
            String originalUrl = s3Service.generateUrl(entity.username, HttpMethod.GET, photo.getId(), "original");
            String thumbnailUrl = s3Service.generateUrl(entity.username, HttpMethod.GET, photo.getId(), "thumbnail");
            System.out.println("Original URL: " + originalUrl);
            System.out.println("Thumbnail URL: " + thumbnailUrl);

            photoResponses.add(new PhotoResponse(
                photo.getId(),
                originalUrl,
                thumbnailUrl,
                photo.getCaption(),
                photo.getLikeCount(),
                photo.getPostedBy(),
                photo.getPostedAt()
            ));
        }

        return ResponseEntity.ok().body(photoResponses);
    }
}
