package com.example.printserver.repo;
import com.example.printserver.model.PrintJob;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PrintJobRepository extends JpaRepository<PrintJob, Long> {}
