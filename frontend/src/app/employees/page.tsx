"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Search, User, Briefcase } from "lucide-react";
import { employeeApi } from "@/lib/api";
import { Employee, EmployeeRequest, WorkloadResponse } from "@/types";
import Modal from "@/components/Modal";
import WorkloadBar from "@/components/WorkloadBar";

const EMPTY_FORM: EmployeeRequest = {
  employeeCode: "",
  fullName: "",
  email: "",
  role: "",
  department: "",
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<EmployeeRequest>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Detail drawer
  const [selected, setSelected] = useState<Employee | null>(null);
  const [workload, setWorkload] = useState<WorkloadResponse | null>(null);
  const [loadingWorkload, setLoadingWorkload] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    employeeApi
      .getAll()
      .then(setEmployees)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSelect = async (emp: Employee) => {
    setSelected(emp);
    setWorkload(null);
    setLoadingWorkload(true);
    try {
      const w = await employeeApi.getWorkload(emp.employeeId);
      setWorkload(w);
    } catch {
      setWorkload(null);
    } finally {
      setLoadingWorkload(false);
    }
  };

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

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        {/* Table */}
        <div style={{ flex: 1, minWidth: 0 }}>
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
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <div className="empty-state">
                          <User size={32} />
                          <h3>No employees found</h3>
                          <p>Try adjusting your search or add a new employee</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((emp) => (
                      <tr
                        key={emp.employeeId}
                        onClick={() => handleSelect(emp)}
                        style={{ cursor: "pointer" }}
                      >
                        <td><span className="td-code">{emp.employeeCode}</span></td>
                        <td className="td-primary">{emp.fullName}</td>
                        <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{emp.email}</td>
                        <td>{emp.role}</td>
                        <td>{emp.department}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="card" style={{ width: 280, flexShrink: 0, animation: "slideUp 0.2s ease" }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--violet))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, color: "#fff", margin: "0 auto 12px" }}>
                {selected.fullName.charAt(0)}
              </div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "var(--text-primary)" }}>{selected.fullName}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{selected.email}</div>
            </div>

            {[
              { icon: "🏷️", label: "Code", value: selected.employeeCode },
              { icon: "💼", label: "Role", value: selected.role },
              { icon: "🏢", label: "Department", value: selected.department },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)" }}>{icon} {label}</span>
                <span style={{ color: "var(--text-primary)", fontWeight: 500, textAlign: "right", maxWidth: "60%" }}>{value}</span>
              </div>
            ))}

            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Workload</div>
              {loadingWorkload ? (
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Loading…</div>
              ) : workload ? (
                <>
                  <WorkloadBar value={workload.totalAllocation} />
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>
                    Available: <strong style={{ color: "var(--success)" }}>{workload.available}%</strong>
                  </div>
                </>
              ) : (
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>No allocations</div>
              )}
            </div>

            <button className="btn btn-secondary btn-sm" style={{ marginTop: 16, width: "100%", justifyContent: "center" }} onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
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
