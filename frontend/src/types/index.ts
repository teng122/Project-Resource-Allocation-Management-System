// ── Entities ──────────────────────────────────────────────────────────────────

export interface Employee {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  email: string;
  role: string;
  department: string;
}

export interface Project {
  projectId: number;
  projectCode: string;
  projectName: string;
  customer: string;
  status: "PLANNING" | "ACTIVE" | "COMPLETED";
  startDate: string; // ISO date string
  endDate: string;
}

export interface Allocation {
  allocationId: number;
  employee: Employee;
  project: Project;
  allocationPercent: number;
  roleInProject: string;
  startDate: string;
  endDate: string;
}

// ── Request DTOs ───────────────────────────────────────────────────────────────

export interface EmployeeRequest {
  employeeCode: string;
  fullName: string;
  email: string;
  role: string;
  department: string;
}

export interface ProjectRequest {
  projectCode: string;
  projectName: string;
  customer: string;
  status: string;
  startDate: string;
  endDate: string;
}

export interface AllocationRequest {
  employeeId: number;
  projectId: number;
  allocationPercent: number;
  roleInProject: string;
  startDate: string;
  endDate: string;
}

// ── Report DTOs ────────────────────────────────────────────────────────────────

export interface WorkloadResponse {
  employeeId: number;
  employeeName: string;
  totalAllocation: number;
  available: number;
}

export interface UtilizationReportResponse {
  employeeId: number;
  employeeName: string;
  totalAllocation: number;
}

export interface AvailableResourceResponse {
  employeeId: number;
  employeeName: string;
  availablePercent: number;
}

export interface OverloadedReportResponse {
  employeeId: number;
  employeeName: string;
  totalAllocation: number;
}
