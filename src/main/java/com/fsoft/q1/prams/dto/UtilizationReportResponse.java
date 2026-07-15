package com.fsoft.q1.prams.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UtilizationReportResponse {
    private Long employeeId;
    private String employeeName;
    private Integer totalAllocation;
}