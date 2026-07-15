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

    // 1. Tính tổng allocation_percent hiện tại của một nhân viên (Business Rule 2 & Get Workload)
    // Dùng COALESCE để trả về 0 nếu nhân viên chưa tham gia dự án nào, tránh bị lỗi NullPointerException
    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) " +
            "FROM Allocation a " +
            "WHERE a.employee.employeeId = :employeeId")
    Integer sumAllocationByEmployeeId(@Param("employeeId") Long employeeId);

    // 2. Tính tổng allocation_percent của nhân viên ngoại trừ một allocation cụ thể (Dùng khi UPDATE allocation)
    @Query("SELECT COALESCE(SUM(a.allocationPercent), 0) " +
            "FROM Allocation a " +
            "WHERE a.employee.employeeId = :employeeId AND a.allocationId <> :excludeAllocationId")
    Integer sumAllocationByEmployeeIdExcludeCurrent(@Param("employeeId") Long employeeId,
                                                    @Param("excludeAllocationId") Long excludeAllocationId);

    // 3. Tìm danh sách Allocation của một nhân viên cụ thể
    List<Allocation> findByEmployeeEmployeeId(Long employeeId);

    // 1. Lấy báo cáo Utilization (Danh sách tất cả nhân viên kèm tổng allocation)
    @Query("SELECT new com.fsoft.q1.prams.dto.UtilizationReportResponse(e.employeeId, e.fullName, COALESCE(CAST(SUM(a.allocationPercent) AS int), 0)) " +
            "FROM Employee e LEFT JOIN Allocation a ON e.employeeId = a.employee.employeeId " +
            "GROUP BY e.employeeId, e.fullName")
    List<UtilizationReportResponse> getUtilizationReport();

    // 2. Lấy danh sách nhân viên khả dụng (Available < 100% -> Tương đương SUM(allocation) < 100)
    @Query("SELECT new com.fsoft.q1.prams.dto.AvailableResourceResponse(e.employeeId, e.fullName, 100 - COALESCE(CAST(SUM(a.allocationPercent) AS int), 0)) " +
            "FROM Employee e LEFT JOIN Allocation a ON e.employeeId = a.employee.employeeId " +
            "GROUP BY e.employeeId, e.fullName " +
            "HAVING COALESCE(SUM(a.allocationPercent), 0) < 100")
    List<AvailableResourceResponse> getAvailableResourcesReport();

    // 3. Lấy danh sách nhân viên quá tải (Overloaded > 90% -> SUM(allocation) > 90)
    @Query("SELECT new com.fsoft.q1.prams.dto.OverloadedReportResponse(e.employeeId, e.fullName, COALESCE(CAST(SUM(a.allocationPercent) AS int), 0)) " +
            "FROM Employee e LEFT JOIN Allocation a ON e.employeeId = a.employee.employeeId " +
            "GROUP BY e.employeeId, e.fullName " +
            "HAVING COALESCE(SUM(a.allocationPercent), 0) > 90")
    List<OverloadedReportResponse> getOverloadedResourcesReport();
}