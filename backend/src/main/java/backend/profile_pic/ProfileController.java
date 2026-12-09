package backend.profile_pic;

import java.util.*;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.amazonaws.HttpMethod;

import backend.S3.S3Service;
import jakarta.validation.constraints.NotBlank;

@RestController
@RequestMapping("/profile-pic")
public class ProfileController {

    private final S3Service s3Service;
    private final ProfileRepository profileRepository;

    public ProfileController(S3Service s3Service, ProfileRepository profileRepository) {
        this.s3Service = s3Service;
        this.profileRepository = profileRepository;
    }

    public record UserIdToS3Url(
            @NotBlank UUID userId) {
    }

    public record S3PreSignedUrlResponse(
            @NotBlank String profilePicUrl,
            @NotBlank UUID id) {
    }

    public record UploadToS3(
            @NotBlank String id,
            @NotBlank String postedBy) {
    }

    public record FetchPhotoById(
            @NotBlank String username,
            @NotBlank UUID userId,
            @NotBlank UUID photoId) {
    }

    public record ProfilePicResponse(
            @NotBlank UUID photoId,
            @NotBlank String profilePicUrl,
            @NotBlank UUID postedBy,
            @NotBlank LocalDateTime postedAt) {
    }

    @PostMapping("/generate-pre-signed-url-to-upload-profile-pic")
    public ResponseEntity<S3PreSignedUrlResponse> generatePreSignedUrl(@RequestBody UserIdToS3Url entity) {
        UUID id = UUID.randomUUID();

        String profilePicUrl = s3Service.generateUrl(entity.userId, HttpMethod.PUT, id, "profile");

        return ResponseEntity.ok().body(new S3PreSignedUrlResponse(profilePicUrl, id));
    }

    @PostMapping("/save-profile-pic-to-database")
    public ResponseEntity<Void> uploadToS3(@RequestBody UploadToS3 entity) {

        Profile profile = new Profile(
            UUID.fromString(entity.id),
            null,
            UUID.fromString(entity.postedBy),
            LocalDateTime.now()
        );

            profileRepository.save(profile);
            
        return ResponseEntity.ok().build();
    }

    @PostMapping("/generate-pre-signed-url-to-retrieve-profile-pic")
    public ResponseEntity<ProfilePicResponse> generatePreSignedUrlToRetrieve(@RequestBody FetchPhotoById entity) {
        Profile profilePic = profileRepository.findByPostedBy(entity.userId).get(0);

            String profilePicUrl = s3Service.generateUrl(entity.userId, HttpMethod.GET, profilePic.getProfilePicId(), "profile");

            ProfilePicResponse profilePicResponses = new ProfilePicResponse(
                profilePic.getProfilePicId(),
                profilePicUrl,
                profilePic.getPostedBy(),
                profilePic.getPostedAt()
            );
        

        return ResponseEntity.ok().body(profilePicResponses);
    }
}
