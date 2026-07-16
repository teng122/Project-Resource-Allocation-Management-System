"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Search, User } from "lucide-react";
import { employeeApi } from "@/lib/api";
import { Employee, EmployeeRequest } from "@/types";
import Modal from "@/components/Modal";
import WorkloadBar from "@/components/WorkloadBar";

// Định nghĩa Interface mở rộng để lưu trữ tạm thời workload lấy được ngay trên bảng
interface EmployeeWithUtilization extends Employee {
  totalAllocation?: number;
}

const EMPTY_FORM: EmployeeRequest = {
  employeeCode: "",
  fullName: "",
  email: "",
  role: "",
  department: "",
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeWithUtilization[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<EmployeeRequest>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Hàm load gọi trực tiếp getWorkload song song để lấy thông tin cho bảng chính
  const load = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Lấy toàn bộ danh sách nhân viên cơ bản trước
      const emps = await employeeApi.getAll();

      // 2. Chạy đồng thời các Request lấy Workload của từng nhân viên
      const empsWithWorkload = await Promise.all(
        emps.map(async (emp) => {
          try {
            const w = await employeeApi.getWorkload(emp.employeeId);
            return {
              ...emp,
              totalAllocation: w.totalAllocation,
            };
          } catch (err) {
            console.error(`Failed to get workload for employee ${emp.employeeId}:`, err);
            return {
              ...emp,
              totalAllocation: 0,
            };
          }
        })
      );

      setEmployees(empsWithWorkload);
    } catch (err) {
      console.error("Failed to load employees list:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await employeeApi.create(form);
      setShowCreate(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create employee");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = employees.filter(
    (e) =>
      e.fullName.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase()) ||
      e.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Employees</h2>
            <p>Manage your team members and view workloads</p>
          </div>
          <button id="btn-create-employee" className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Add Employee
          </button>
        </div>
      </div>

      {/* Table - Đã loại bỏ flex container và để rộng tối đa */}
      <div className="table-container">
        <div className="table-toolbar">
          <div className="search-input-wrapper">
            <Search size={15} />
            <input
              id="employee-search"
              className="search-input"
              placeholder="Search by name, code, role…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{filtered.length} employees</span>
        </div>

        {loading ? (
          <div className="loading-center"><div className="loading-spinner" /></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th style={{ width: 160 }}>Workload Capacity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <User size={32} />
                      <h3>No employees found</h3>
                      <p>Try adjusting your search or add a new employee</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.employeeId}>
                    <td><span className="td-code">{emp.employeeCode}</span></td>
                    <td className="td-primary">{emp.fullName}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{emp.email}</td>
                    <td>{emp.role}</td>
                    <td>{emp.department}</td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <WorkloadBar value={emp.totalAllocation ?? 0} />
                        <span style={{ fontSize: 11, fontWeight: 600, color: (emp.totalAllocation ?? 0) > 90 ? "var(--danger)" : "var(--text-secondary)" }}>
                          {emp.totalAllocation ?? 0}% Allocated
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <Modal title="Add New Employee" onClose={() => { setShowCreate(false); setError(""); }}>
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="emp-code">Employee Code *</label>
                <input id="emp-code" className="form-input" placeholder="EMP001" required
                  value={form.employeeCode} onChange={e => setForm({ ...form, employeeCode: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="emp-dept">Department *</label>
                <input id="emp-dept" className="form-input" placeholder="FSOFT-Q1" required
                  value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="emp-name">Full Name *</label>
              <input id="emp-name" className="form-input" placeholder="Nguyen Van A" required
                value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="emp-email">Email *</label>
              <input id="emp-email" className="form-input" type="email" placeholder="name@company.com" required
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="emp-role">Role *</label>
              <input id="emp-role" className="form-input" placeholder="Senior Developer" required
                value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} />
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-footer">
              <button type="button" className="btn btn-secondary" onClick={() => { setShowCreate(false); setError(""); }}>Cancel</button>
              <button id="btn-submit-employee" type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Creating…" : "Create Employee"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}