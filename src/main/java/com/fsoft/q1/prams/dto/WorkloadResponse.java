package com.fsoft.q1.prams.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorkloadResponse {
    private Long employeeId;
    private String employeeName;
    private Integer totalAllocation;
    private Integer available;
}