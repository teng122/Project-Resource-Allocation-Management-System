package com.fsoft.q1.prams.repository;

import com.fsoft.q1.prams.dto.AvailableResourceResponse;
import com.fsoft.q1.prams.dto.OverloadedReportResponse;
import com.fsoft.q1.prams.dto.UtilizationReportResponse;
import com.fsoft.q1.prams.entity.Allocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    // 1. Tính tổng allocation_percent hiện tại của một nhân viên (Chỉ tính các dự án chưa COMPLETED)
    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) FROM Allocation a " +
            "WHERE a.employee.employeeId = :employeeId " +
            "AND a.project.status <> 'COMPLETED'")
    Integer sumAllocationByEmployeeId(@Param("employeeId") Long employeeId);

    // 2. Tính tổng allocation_percent của nhân viên ngoại trừ một allocation cụ thể (Chỉ tính các dự án chưa COMPLETED)
    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) FROM Allocation a " +
            "WHERE a.employee.employeeId = :employeeId " +
            "AND a.allocationId <> :excludeAllocationId " +
            "AND a.project.status <> 'COMPLETED'")
    Integer sumAllocationByEmployeeIdExcludeCurrent(@Param("employeeId") Long employeeId,
                                                    @Param("excludeAllocationId") Long excludeAllocationId);

    // 3. Tìm danh sách Allocation của một nhân viên cụ thể
    List<Allocation> findByEmployeeEmployeeId(Long employeeId);

    // 1. Lấy báo cáo Utilization
    @Query("SELECT new com.fsoft.q1.prams.dto.UtilizationReportResponse(" +
            "e.employeeId, e.fullName, " +
            "COALESCE((SELECT SUM(a.allocationPercent) FROM Allocation a WHERE a.employee = e AND a.project.status <> 'COMPLETED'), 0L)) " +
            "FROM Employee e")
    List<UtilizationReportResponse> getUtilizationReport();

    // 2. Lấy danh sách nhân viên khả dụng
    @Query("SELECT new com.fsoft.q1.prams.dto.AvailableResourceResponse(" +
            "e.employeeId, e.fullName, " +
            "CAST(100 - COALESCE((SELECT SUM(a.allocationPercent) FROM Allocation a WHERE a.employee = e AND a.project.status <> 'COMPLETED'), 0) AS int)) " +
            "FROM Employee e")
    List<AvailableResourceResponse> getAvailableResourcesReport();

    // 3. Báo cáo Overloaded (Được sửa đổi sang Subquery an toàn tuyệt đối)
    @Query("SELECT new com.fsoft.q1.prams.dto.OverloadedReportResponse(" +
            "e.employeeId, e.fullName, " +
            "(SELECT SUM(a.allocationPercent) FROM Allocation a WHERE a.employee = e AND a.project.status <> 'COMPLETED')) " +
            "FROM Employee e " +
            "WHERE (SELECT SUM(a.allocationPercent) FROM Allocation a WHERE a.employee = e AND a.project.status <> 'COMPLETED') > 90L")
    List<OverloadedReportResponse> getOverloadedResourcesReport();

    // 7. Hàm phụ trợ dùng khi CREATE
    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) FROM Allocation a " +
            "WHERE a.employee.employeeId = :employeeId " +
            "AND a.project.status <> 'COMPLETED'")
    Integer sumAllocationPercentByEmployeeIdAndActiveProjects(@Param("employeeId") Long employeeId);

    // 8. Hàm phụ trợ dùng khi UPDATE
    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) FROM Allocation a " +
            "WHERE a.employee.employeeId = :employeeId " +
            "AND a.allocationId <> :currentAllocationId " +
            "AND a.project.status <> 'COMPLETED'")
    Integer sumAllocationPercentByEmployeeIdAndActiveProjectsExcludeCurrent(
            @Param("employeeId") Long employeeId,
            @Param("currentAllocationId") Long currentAllocationId);
}