package com.fsoft.q1.prams.service.impl;

import com.fsoft.q1.prams.dto.*;
import com.fsoft.q1.prams.exception.AllocationExceededException;
import com.fsoft.q1.prams.exception.EmployeeNotFoundException;
import com.fsoft.q1.prams.exception.InvalidProjectStatusException;
import com.fsoft.q1.prams.exception.ProjectNotFoundException;
import com.fsoft.q1.prams.entity.Allocation;
import com.fsoft.q1.prams.entity.Employee;
import com.fsoft.q1.prams.entity.Project;
import com.fsoft.q1.prams.repository.AllocationRepository;
import com.fsoft.q1.prams.repository.EmployeeRepository;
import com.fsoft.q1.prams.repository.ProjectRepository;
import com.fsoft.q1.prams.service.AllocationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AllocationServiceImpl implements AllocationService {

    private final AllocationRepository allocationRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    @Override
    @Transactional
    public Allocation createAllocation(AllocationRequest request) {
        log.info("Attempting to create allocation for employee ID: {} in project ID: {}",
                request.getEmployeeId(), request.getProjectId());

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new EmployeeNotFoundException("Employee not found with ID: " + request.getEmployeeId()));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + request.getProjectId()));

        // --- Bổ sung validate ngày tháng ---
        validateAllocationDates(
                request.getStartDate(),
                request.getEndDate(),
                project.getStartDate(),
                project.getEndDate()
        );

        // Business Rule 3: Trạng thái COMPLETED
        if ("COMPLETED".equalsIgnoreCase(project.getStatus())) {
            log.warn("Rejected allocation: Project ID {} is already COMPLETED", project.getProjectId());
            throw new InvalidProjectStatusException("Cannot allocate resources to a COMPLETED project");
        }

        // Business Rule 2: Đảm bảo không quá 100%
        Integer currentAllocationSum = allocationRepository.sumAllocationByEmployeeId(employee.getEmployeeId());
        if (currentAllocationSum + request.getAllocationPercent() > 100) {
            throw new AllocationExceededException("Employee allocation exceeds 100%");
        }

        Allocation allocation = Allocation.builder()
                .employee(employee)
                .project(project)
                .allocationPercent(request.getAllocationPercent())
                .roleInProject(request.getRoleInProject())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();

        return allocationRepository.save(allocation);
    }

    @Override
    @Transactional
    public Allocation updateAllocation(Long id, AllocationRequest request) {
        log.info("Attempting to update allocation ID: {}", id);

        Allocation existingAllocation = allocationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Allocation not found with ID: " + id));

        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new EmployeeNotFoundException("Employee not found with ID: " + request.getEmployeeId()));

        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + request.getProjectId()));

        // --- Bổ sung validate ngày tháng khi cập nhật ---
        validateAllocationDates(
                request.getStartDate(),
                request.getEndDate(),
                project.getStartDate(),
                project.getEndDate()
        );

        if ("COMPLETED".equalsIgnoreCase(project.getStatus())) {
            throw new InvalidProjectStatusException("Cannot allocate resources to a COMPLETED project");
        }

        Integer currentAllocationSumExcludeCurrent = allocationRepository.sumAllocationByEmployeeIdExcludeCurrent(employee.getEmployeeId(), id);
        if (currentAllocationSumExcludeCurrent + request.getAllocationPercent() > 100) {
            throw new AllocationExceededException("Employee allocation exceeds 100%");
        }

        // Tiến hành gán dữ liệu mới và lưu...
        existingAllocation.setEmployee(employee);
        existingAllocation.setProject(project);
        existingAllocation.setAllocationPercent(request.getAllocationPercent());
        existingAllocation.setRoleInProject(request.getRoleInProject());
        existingAllocation.setStartDate(request.getStartDate());
        existingAllocation.setEndDate(request.getEndDate());

        return allocationRepository.save(existingAllocation);
    }

    @Override
    @Transactional
    public void deleteAllocation(Long id) {
        log.info("Attempting to remove allocation ID: {}", id); // Logging theo Mục 7
        if (!allocationRepository.existsById(id)) {
            throw new IllegalArgumentException("Allocation not found with ID: " + id);
        }
        allocationRepository.deleteById(id);
        log.info("Successfully removed allocation ID: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public WorkloadResponse getEmployeeWorkload(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EmployeeNotFoundException("Employee not found with ID: " + employeeId));

        Integer totalAllocation = allocationRepository.sumAllocationByEmployeeId(employeeId);
        Integer available = 100 - totalAllocation;

        return WorkloadResponse.builder()
                .employeeId(employee.getEmployeeId())
                .employeeName(employee.getFullName())
                .totalAllocation(totalAllocation)
                .available(available)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<UtilizationReportResponse> getUtilizationReport() {
        log.info("Generating Employee Utilization Report");
        return allocationRepository.getUtilizationReport();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AvailableResourceResponse> getAvailableResourcesReport() {
        log.info("Generating Available Resources Report");
        return allocationRepository.getAvailableResourcesReport();
    }

    @Override
    @Transactional(readOnly = true)
    public List<OverloadedReportResponse> getOverloadedResourcesReport() {
        log.info("Generating Overloaded Resources Report");
        return allocationRepository.getOverloadedResourcesReport();
    }

    private void validateAllocationDates(LocalDate allocStart, LocalDate allocEnd, LocalDate projStart, LocalDate projEnd) {
        // Rule 1: startDate của Allocation phải trước hoặc bằng endDate của Allocation
        if (allocStart.isAfter(allocEnd)) {
            throw new IllegalArgumentException("Allocation start date must be before or equal to end date");
        }

        // Rule 2: Thời gian Allocation phải nằm trong thời gian hoạt động của Project
        if (projStart != null && allocStart.isBefore(projStart)) {
            throw new IllegalArgumentException("Allocation start date (" + allocStart
                    + ") cannot be before Project start date (" + projStart + ")");
        }

        if (projEnd != null && allocEnd.isAfter(projEnd)) {
            throw new IllegalArgumentException("Allocation end date (" + allocEnd
                    + ") cannot be after Project end date (" + projEnd + ")");
        }
    }
}