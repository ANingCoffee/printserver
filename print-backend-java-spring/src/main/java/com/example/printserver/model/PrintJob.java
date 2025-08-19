package com.example.printserver.model;
//import jakarta.persistence.*;
//import jakarta.persistence.*;
import javax.persistence.*;

import java.time.Instant;
@Entity
public class PrintJob {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String userId; private String fileId; private String fileName; private String printerId;
  @Column(length = 4000) private String optionsJson; private String status; private String ippJobId; private String errorCode;
  private Instant createdAt = Instant.now(); private Instant updatedAt = Instant.now();
  public Long getId() { return id; }
  public String getUserId() { return userId; } public void setUserId(String v){userId=v;}
  public String getFileId() { return fileId; } public void setFileId(String v){fileId=v;}
  public String getFileName() { return fileName; } public void setFileName(String v){fileName=v;}
  public String getPrinterId() { return printerId; } public void setPrinterId(String v){printerId=v;}
  public String getOptionsJson() { return optionsJson; } public void setOptionsJson(String v){optionsJson=v;}
  public String getStatus() { return status; } public void setStatus(String v){status=v;}
  public String getIppJobId() { return ippJobId; } public void setIppJobId(String v){ippJobId=v;}
  public String getErrorCode() { return errorCode; } public void setErrorCode(String v){errorCode=v;}
  public Instant getCreatedAt() { return createdAt; } public void setCreatedAt(Instant v){createdAt=v;}
  public Instant getUpdatedAt() { return updatedAt; } public void setUpdatedAt(Instant v){updatedAt=v;}
}
