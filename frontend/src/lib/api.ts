import {
  Employee,
  EmployeeRequest,
  Project,
  ProjectRequest,
  Allocation,
  AllocationRequest,
  WorkloadResponse,
  UtilizationReportResponse,
  AvailableResourceResponse,
  OverloadedReportResponse,
} from "@/types";

const BASE = "/api";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Employee ──────────────────────────────────────────────────────────────────
export const employeeApi = {
  getAll: () => request<Employee[]>("/employees"),
  getById: (id: number) => request<Employee>(`/employees/${id}`),
  create: (data: EmployeeRequest) =>
    request<Employee>("/employees", { method: "POST", body: JSON.stringify(data) }),
  getWorkload: (id: number) => request<WorkloadResponse>(`/employees/${id}/workload`),
};

// ── Project ───────────────────────────────────────────────────────────────────
export const projectApi = {
  getAll: () => request<Project[]>("/projects"),
  getById: (id: number) => request<Project>(`/projects/${id}`),
  create: (data: ProjectRequest) =>
    request<Project>("/projects", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: ProjectRequest) => request<Project>(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// ── Allocation ────────────────────────────────────────────────────────────────
export const allocationApi = {
  create: (data: AllocationRequest) =>
    request<Allocation>("/allocations", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: AllocationRequest) =>
    request<Allocation>(`/allocations/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<void>(`/allocations/${id}`, { method: "DELETE" }),
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportApi = {
  utilization: () => request<UtilizationReportResponse[]>("/reports/utilization"),
  available: () => request<AvailableResourceResponse[]>("/reports/available"),
  overloaded: () => request<OverloadedReportResponse[]>("/reports/overloaded"),
};
