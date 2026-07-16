"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, GitBranch, AlertTriangle, UserPlus, Briefcase } from "lucide-react";
import { allocationApi, employeeApi, projectApi } from "@/lib/api";
import { Allocation, AllocationRequest, Employee, Project } from "@/types";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import WorkloadBar from "@/components/WorkloadBar";

const EMPTY_FORM: AllocationRequest = {
  employeeId: 0,
  projectId: 0,
  allocationPercent: 50,
  roleInProject: "",
  startDate: "",
  endDate: "",
};

export default function AllocationsPage() {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Allocation | null>(null);
  const [form, setForm] = useState<AllocationRequest>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // workload preview for selected employee
  const [empWorkload, setEmpWorkload] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [emps, projs] = await Promise.all([employeeApi.getAll(), projectApi.getAll()]);
      setEmployees(emps);
      setProjects(projs);

      // Nếu backend của bạn có API lấy các allocation hiện tại hoặc bạn mock từ API khác,
      // bạn có thể bổ sung setAllocations tại đây. Hiện tại giữ nguyên cơ chế state của bạn.
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // When employee changes in form, fetch workload
  useEffect(() => {
    if (!form.employeeId) { setEmpWorkload(null); return; }
    employeeApi
      .getWorkload(form.employeeId)
      .then((w) => setEmpWorkload(w.totalAllocation))
      .catch(() => setEmpWorkload(0));
  }, [form.employeeId]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowModal(true);
  };

  // Hàm mới: Mở modal tạo allocation từ một Project cụ thể
  const openCreateForProject = (project: Project) => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      projectId: project.projectId,
      // Nếu bạn muốn tự động lấy khoảng thời gian chạy của Project làm ngày mặc định:
      startDate: project.startDate || "",
      endDate: project.endDate || ""
    });
    setError("");
    setShowModal(true);
  };

  const openEdit = (alloc: Allocation) => {
    setEditing(alloc);
    setForm({
      employeeId: alloc.employee.employeeId,
      projectId: alloc.project.projectId,
      allocationPercent: alloc.allocationPercent,
      roleInProject: alloc.roleInProject,
      startDate: alloc.startDate,
      endDate: alloc.endDate,
    });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.employeeId || !form.projectId) { setError("Please select employee and project."); return; }
    setSubmitting(true);
    try {
      if (editing) {
        const updated = await allocationApi.update(editing.allocationId, form);
        setAllocations((prev) => prev.map((a) => a.allocationId === updated.allocationId ? updated : a));
      } else {
        const created = await allocationApi.create(form);
        setAllocations((prev) => [...prev, created]);
      }
      setShowModal(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    try {
      await allocationApi.delete(id);
      setAllocations((prev) => prev.filter((a) => a.allocationId !== id));
      setDeleteId(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // Lọc danh sách các project có trạng thái KHÁC 'COMPLETED'
  const activeProjects = projects.filter((p) => p.status !== "COMPLETED");

  const potentialTotal = empWorkload !== null
    ? empWorkload + (editing ? form.allocationPercent - editing.allocationPercent : form.allocationPercent)
    : null;

  return (
    <>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Resource Allocation</h2>
            <p>Assign employees to active projects and monitor team capacity</p>
          </div>
          <button id="btn-create-allocation" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New Allocation
          </button>
        </div>
      </div>

      {/* KHU VỰC 1: BẢNG CÁC DỰ ÁN ĐANG HOẠT ĐỘNG (THEO YÊU CẦU MỚI) */}
      <div className="table-container" style={{ marginBottom: 30 }}>
        <div className="table-toolbar">
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>
            <Briefcase size={15} style={{ display: "inline", marginRight: 6, color: "var(--accent)" }} />
            Active Projects (Eligible for Allocation)
          </span>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{activeProjects.length} projects</span>
        </div>

        {loading ? (
          <div className="loading-center"><div className="loading-spinner" /></div>
        ) : activeProjects.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={36} />
            <h3>No active projects</h3>
            <p>All projects are completed or none have been created yet.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Project Code</th>
                <th>Project Name</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Duration</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {activeProjects.map((p) => (
                <tr key={p.projectId}>
                  <td className="td-primary">{p.projectCode}</td>
                  <td style={{ fontWeight: 500 }}>{p.projectName}</td>
                  <td style={{ color: "var(--text-secondary)" }}>{p.customer}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {p.startDate && p.endDate ? `${p.startDate} → ${p.endDate}` : "N/A"}
                  </td>
                  <td>
                    <div className="actions-cell" style={{ justifyContent: "flex-end" }}>
                      <button
                        id={`btn-assign-project-${p.projectId}`}
                        className="btn btn-primary btn-sm"
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px" }}
                        onClick={() => openCreateForProject(p)}
                      >
                        <UserPlus size={14} /> Assign Employee
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <Modal title={editing ? "Edit Allocation" : "Create Allocation"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="alloc-emp">Employee *</label>
                <select id="alloc-emp" className="form-select" required
                  value={form.employeeId || ""}
                  onChange={e => setForm({ ...form, employeeId: Number(e.target.value) })}>
                  <option value="">Select employee…</option>
                  {employees.map((e) => (
                    <option key={e.employeeId} value={e.employeeId}>{e.fullName} ({e.employeeCode})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="alloc-proj">Project *</label>
                <select id="alloc-proj" className="form-select" required
                  value={form.projectId || ""}
                  onChange={e => setForm({ ...form, projectId: Number(e.target.value) })}>
                  <option value="">Select project…</option>
                  {/* Danh sách select trong modal vẫn dùng các project hoạt động */}
                  {activeProjects.map((p) => (
                    <option key={p.projectId} value={p.projectId}>{p.projectName} ({p.status})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Workload Preview */}
            {form.employeeId > 0 && empWorkload !== null && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>Current workload</div>
                <WorkloadBar value={empWorkload} />
                {potentialTotal !== null && potentialTotal > 100 && (
                  <div className="alert alert-danger" style={{ marginTop: 8, marginBottom: 0 }}>
                    <AlertTriangle size={15} />
                    Total would be {potentialTotal}% — exceeds 100%!
                  </div>
                )}
                {potentialTotal !== null && potentialTotal <= 100 && (
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>
                    After this allocation: <strong style={{ color: potentialTotal > 90 ? "var(--warning)" : "var(--success)" }}>{potentialTotal}%</strong>
                  </div>
                )}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="alloc-pct">Allocation % *</label>
                <input id="alloc-pct" className="form-input" type="number" min={1} max={100} required
                  value={form.allocationPercent}
                  onChange={e => setForm({ ...form, allocationPercent: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="alloc-role">Role in Project *</label>
                <input id="alloc-role" className="form-input" placeholder="Backend Developer" required
                  value={form.roleInProject}
                  onChange={e => setForm({ ...form, roleInProject: e.target.value })} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="alloc-start">Start Date *</label>
                <input id="alloc-start" className="form-input" type="date" required
                  value={form.startDate}
                  onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="alloc-end">End Date *</label>
                <input id="alloc-end" className="form-input" type="date" required
                  value={form.endDate}
                  onChange={e => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button id="btn-submit-allocation" type="submit" className="btn btn-primary" disabled={submitting || (potentialTotal !== null && potentialTotal > 100)}>
                {submitting ? "Saving…" : editing ? "Update" : "Create Allocation"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {deleteId !== null && (
        <Modal title="Confirm Delete" onClose={() => setDeleteId(null)}>
          <p style={{ color: "var(--text-secondary)", marginBottom: 20 }}>
            Are you sure you want to remove this allocation? This action cannot be undone.
          </p>
          <div className="form-footer">
            <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
            <button id="btn-confirm-delete" className="btn btn-danger" disabled={deleting} onClick={() => handleDelete(deleteId)}>
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}