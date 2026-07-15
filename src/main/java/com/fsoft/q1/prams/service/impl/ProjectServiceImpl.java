package com.fsoft.q1.prams.service.impl;

import com.fsoft.q1.prams.dto.ProjectRequest;
import com.fsoft.q1.prams.exception.ProjectNotFoundException;
import com.fsoft.q1.prams.entity.Project;
import com.fsoft.q1.prams.repository.ProjectRepository;
import com.fsoft.q1.prams.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;

    @Override
    @Transactional
    public Project createProject(ProjectRequest request) {
        if (projectRepository.existsByProjectCode(request.getProjectCode())) {
            throw new IllegalArgumentException("Project code already exists: " + request.getProjectCode());
        }

        // Kiểm tra ngày bắt đầu và kết thúc của dự án
        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new IllegalArgumentException("Project start date must be before or equal to end date");
        }

        Project project = Project.builder()
                .projectCode(request.getProjectCode())
                .projectName(request.getProjectName())
                .customer(request.getCustomer())
                .status(request.getStatus().toUpperCase())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();

        return projectRepository.save(project);
    }

    @Override
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    @Override
    public Project getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException("Project not found with ID: " + id));
    }
}