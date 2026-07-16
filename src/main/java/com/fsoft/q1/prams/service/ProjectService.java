package com.fsoft.q1.prams.service;

import com.fsoft.q1.prams.dto.ProjectRequest;
import com.fsoft.q1.prams.entity.Project;

import java.util.List;

public interface ProjectService {
    Project createProject(ProjectRequest request);
    List<Project> getAllProjects();
    Project getProjectById(Long id);
    Project updateProject(Long id, ProjectRequest request);
}