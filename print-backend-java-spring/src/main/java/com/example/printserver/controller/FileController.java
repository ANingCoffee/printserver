package com.example.printserver.controller;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import java.io.IOException;
import java.net.URL;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
@RestController
@RequestMapping("/api/print")
public class FileController {
  private final S3Client s3;
  private final S3Presigner presigner;
  public FileController(S3Client s3, S3Presigner presigner) {
    this.s3 = s3;
    this.presigner = presigner;
  }
  @Value("${s3.bucket}") private String bucket;
  @PostMapping(value="/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public Map<String, Object> upload(@RequestParam("file") MultipartFile file) throws IOException {
    String objectKey = "uploads/" + UUID.randomUUID() + "/" + sanitize(file.getOriginalFilename());
    s3.putObject(PutObjectRequest.builder()
            .bucket(bucket).key(objectKey).contentType(file.getContentType()).build(),
        RequestBody.fromBytes(file.getBytes()));
    Map<String, Object> resp = new HashMap<>();
    resp.put("fileId", objectKey);
    resp.put("fileName", file.getOriginalFilename());
    return resp;
  }
  @PostMapping("/files/{fileId}/presign")
  public Map<String, Object> presign(@PathVariable("fileId") String fileId,
                                     @RequestParam(value = "minutes", defaultValue = "10") long minutes) {
    GetObjectRequest get = GetObjectRequest.builder().bucket(bucket).key(fileId).build();
    GetObjectPresignRequest req = GetObjectPresignRequest.builder()
        .signatureDuration(Duration.ofMinutes(minutes))
        .getObjectRequest(get).build();
    URL url = presigner.presignGetObject(req).url();
    Map<String, Object> resp = new HashMap<>();
    resp.put("url", url.toString());
    resp.put("expiresInMinutes", minutes);
    return resp;
  }
  private String sanitize(String name) {
    return name == null ? "file" : name.replaceAll("[^a-zA-Z0-9._-]", "_");
  }
}
