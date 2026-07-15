package com.fsoft.q1.prams.repository;

import com.fsoft.q1.prams.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    // Tìm kiếm nhân viên nhanh qua mã code (Ví dụ: EMP001)
    Optional<Employee> findByEmployeeCode(String employeeCode);

    // Kiểm tra trùng lặp Email hoặc Employee Code khi tạo mới
    boolean existsByEmployeeCode(String employeeCode);
    boolean existsByEmail(String email);
}