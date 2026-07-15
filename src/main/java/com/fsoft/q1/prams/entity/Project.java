package com.fsoft.q1.prams.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "project")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "project_id")
    private Long projectId;

    @NotBlank(message = "Project code is required")
    @Column(name = "project_code", unique = true, nullable = false, length = 20)
    private String projectCode;

    @NotBlank(message = "Project name is required")
    @Column(name = "project_name", nullable = false, length = 200)
    private String projectName;

    @NotBlank(message = "Customer is required")
    @Column(name = "customer", nullable = false, length = 100)
    private String customer;

    @NotBlank(message = "Status is required")
    @Column(name = "status", nullable = false, length = 20)
    private String status; // PLANNING, ACTIVE, COMPLETED

    @NotNull(message = "Start date is required")
    @Column(name = "start_date")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    @Column(name = "end_date")
    private LocalDate endDate;
}