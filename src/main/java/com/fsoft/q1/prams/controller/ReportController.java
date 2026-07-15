package com.fsoft.q1.prams.controller;

import com.fsoft.q1.prams.dto.AvailableResourceResponse;
import com.fsoft.q1.prams.dto.OverloadedReportResponse;
import com.fsoft.q1.prams.dto.UtilizationReportResponse;
import com.fsoft.q1.prams.service.AllocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
public class ReportController {

    private final AllocationService allocationService;

    // API 4.1: Employee Utilization Report
    @GetMapping("/utilization")
    public ResponseEntity<List<UtilizationReportResponse>> getUtilizationReport() {
        List<UtilizationReportResponse> report = allocationService.getUtilizationReport();
        return ResponseEntity.ok(report);
    }

    // API 4.2: Available Resource Report
    @GetMapping("/available")
    public ResponseEntity<List<AvailableResourceResponse>> getAvailableResourcesReport() {
        List<AvailableResourceResponse> report = allocationService.getAvailableResourcesReport();
        return ResponseEntity.ok(report);
    }

    // API 4.3: Overloaded Employee Report
    @GetMapping("/overloaded")
    public ResponseEntity<List<OverloadedReportResponse>> getOverloadedResourcesReport() {
        List<OverloadedReportResponse> report = allocationService.getOverloadedResourcesReport();
        return ResponseEntity.ok(report);
    }
}