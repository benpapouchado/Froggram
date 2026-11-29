package backend.photo;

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

    public PhotoController(S3Service s3Service){
        this.s3Service = s3Service;
    }

    public record UsernameToS3Url(
        @NotBlank String username
    ){}

    public record S3PreSignedUrlResponse(
        @NotBlank String s3Url
    ){}

    @PostMapping("/generate-pre-signed-url")
    public ResponseEntity<S3PreSignedUrlResponse> generatePreSignedUrl(@RequestBody UsernameToS3Url entity) {
        String url = s3Service.generateUrl(entity.username, HttpMethod.POST);

        return ResponseEntity.ok().body(new S3PreSignedUrlResponse(url));
    }
}
