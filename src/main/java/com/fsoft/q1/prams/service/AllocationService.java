package com.fsoft.q1.prams.service;

import com.fsoft.q1.prams.dto.*;
import com.fsoft.q1.prams.entity.Allocation;

import java.util.List;

public interface AllocationService {
    Allocation createAllocation(AllocationRequest request);
    Allocation updateAllocation(Long id, AllocationRequest request);
    void deleteAllocation(Long id);
    WorkloadResponse getEmployeeWorkload(Long employeeId);
    List<UtilizationReportResponse> getUtilizationReport();
    List<AvailableResourceResponse> getAvailableResourcesReport();
    List<OverloadedReportResponse> getOverloadedResourcesReport();
}