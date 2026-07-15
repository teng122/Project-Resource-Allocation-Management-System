package com.fsoft.q1.prams.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OverloadedReportResponse {
    private Long employeeId;
    private String employeeName;
    private Integer totalAllocation;
}