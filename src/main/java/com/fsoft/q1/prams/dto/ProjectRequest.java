package com.fsoft.q1.prams.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectRequest {

    @NotBlank(message = "Project code is required")
    @Size(max = 20, message = "Project code cannot exceed 20 characters")
    private String projectCode;

    @NotBlank(message = "Project name is required")
    @Size(max = 200, message = "Project name cannot exceed 200 characters")
    private String projectName;

    @NotBlank(message = "Customer is required")
    @Size(max = 100, message = "Customer cannot exceed 100 characters")
    private String customer;

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "PLANNING|ACTIVE|COMPLETED", message = "Status must be PLANNING, ACTIVE, or COMPLETED")
    private String status;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;
}