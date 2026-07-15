package com.fsoft.q1.prams.repository;

import com.fsoft.q1.prams.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Tìm kiếm dự án qua mã code (Ví dụ: NCG)
    Optional<Project> findByProjectCode(String projectCode);

    // Kiểm tra trùng lặp Project Code khi tạo mới
    boolean existsByProjectCode(String projectCode);
}