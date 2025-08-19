package com.example.printserver.controller;
import com.example.printserver.model.PrintJob;
import com.example.printserver.repo.PrintJobRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotBlank;
import javax.validation.constraints.NotBlank;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
@RestController
@RequestMapping("/api/print/jobs")
public class PrintJobController {
  private final PrintJobRepository repo;
  private final ObjectMapper mapper = new ObjectMapper();
  public PrintJobController(PrintJobRepository repo) { this.repo = repo; }
  @PostMapping
  public Map<String, Object> create(@RequestBody CreateJobReq req, Principal principal) throws Exception {
    PrintJob job = new PrintJob();
    job.setUserId(principal != null ? principal.getName() : "anonymous");
    job.setFileId(req.fileId); job.setFileName(req.fileName); job.setPrinterId(req.printerId);
    job.setOptionsJson(mapper.writeValueAsString(req.options != null ? req.options : Map.of()));
    job.setStatus("created"); job.setCreatedAt(Instant.now()); job.setUpdatedAt(Instant.now());
    repo.save(job);
    return Map.of("jobId", job.getId());
  }
  @PatchMapping("/{jobId}")
  public PrintJob update(@PathVariable Long jobId, @RequestBody UpdateJobReq req) {
    PrintJob job = repo.findById(jobId).orElseThrow();
    if (req.status != null) job.setStatus(req.status);
    if (req.ippJobId != null) job.setIppJobId(req.ippJobId);
    if (req.errorCode != null) job.setErrorCode(req.errorCode);
    job.setUpdatedAt(Instant.now());
    return repo.save(job);
  }
  @GetMapping("/{jobId}")
  public PrintJob get(@PathVariable Long jobId) { return repo.findById(jobId).orElseThrow(); }
  public static class CreateJobReq {
    @NotBlank public String fileId; @NotBlank public String fileName; @NotBlank public String printerId;
    public Map<String, Object> options = new HashMap<>();
  }
  public static class UpdateJobReq {
    public String status; public String ippJobId; public String errorCode;
  }
}
