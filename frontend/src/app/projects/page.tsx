"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Search, FolderKanban, Pencil } from "lucide-react";
import { projectApi } from "@/lib/api";
import { Project, ProjectRequest } from "@/types";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";

// Hàm helper lấy ngày hôm nay dưới dạng YYYY-MM-DD
const getTodayDateString = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const EMPTY_FORM: ProjectRequest = {
  projectCode: "",
  projectName: "",
  customer: "",
  status: "PLANNING",
  startDate: "",
  endDate: "",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectRequest>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    projectApi
      .getAll()
      .then(setProjects)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      startDate: getTodayDateString(),
    });
    setError("");
    setShowModal(true);
  };

  const openEdit = (proj: Project, e: React.MouseEvent) => {
    e.stopPropagation(); // Tránh kích hoạt các sự kiện click bong bóng ngoài ý muốn
    setEditing(proj);
    setForm({
      projectCode: proj.projectCode,
      projectName: proj.projectName,
      customer: proj.customer,
      status: proj.status,
      startDate: proj.startDate || "",
      endDate: proj.endDate || "",
    });
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (editing) {
        await projectApi.update(editing.projectId, form);
      } else {
        await projectApi.create(form);
      }
      setShowModal(false);
      setForm(EMPTY_FORM);
      setEditing(null);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = projects.filter(
    (p) =>
      p.projectName.toLowerCase().includes(search.toLowerCase()) ||
      p.projectCode.toLowerCase().includes(search.toLowerCase()) ||
      p.customer.toLowerCase().includes(search.toLowerCase())
  );

  const statusCount = (s: string) => projects.filter((p) => p.status === s).length;

  return (
    <>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Projects</h2>
            <p>Track all projects and their current status</p>
          </div>
          <button id="btn-create-project" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New Project
          </button>
        </div>
      </div>

      {/* Status Summary */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        {[
          { label: "Active", value: statusCount("ACTIVE"), color: "green" },
          { label: "Planning", value: statusCount("PLANNING"), color: "indigo" },
          { label: "Completed", value: statusCount("COMPLETED"), color: "amber" },
          { label: "Total", value: projects.length, color: "violet" },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div className={`stat-icon ${color}`}><FolderKanban size={22} /></div>
            <div className="stat-info">
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="search-input-wrapper">
            <Search size={15} />
            <input id="project-search" className="search-input" placeholder="Search projects…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{filtered.length} projects</span>
        </div>

        {loading ? (
          <div className="loading-center"><div className="loading-spinner" /></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th className="text-right" style={{ paddingRight: 24 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <FolderKanban size={32} />
                      <h3>No projects found</h3>
                      <p>Create your first project</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((proj) => (
                  <tr key={proj.projectId}>
                    <td><span className="td-code">{proj.projectCode}</span></td>
                    <td className="td-primary">{proj.projectName}</td>
                    <td>{proj.customer}</td>
                    <td><StatusBadge status={proj.status} /></td>
                    <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{proj.startDate}</td>
                    <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{proj.endDate}</td>
                    <td>
                      <div className="actions-cell" style={{ justifyContent: "flex-end", paddingRight: 12 }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ display: "flex", alignItems: "center", gap: 6 }}
                          onClick={(e) => openEdit(proj, e)} // Đã sửa: truyền đúng "proj" đang lặp thay vì "selected"
                        >
                          <Pencil size={12} /> Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <Modal title={editing ? "Edit Project" : "Create New Project"} onClose={() => { setShowModal(false); setError(""); setEditing(null); }}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="proj-code">Project Code *</label>
                <input
                  id="proj-code"
                  className="form-input"
                  placeholder="NCG"
                  required
                  disabled={!!editing}
                  value={form.projectCode}
                  onChange={e => setForm({ ...form, projectCode: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="proj-status">Status *</label>
                <select id="proj-status" className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="PLANNING">PLANNING</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="proj-name">Project Name *</label>
              <input id="proj-name" className="form-input" placeholder="NextGen Project" required
                value={form.projectName} onChange={e => setForm({ ...form, projectName: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="proj-customer">Customer *</label>
              <input id="proj-customer" className="form-input" placeholder="Customer A" required
                value={form.customer} onChange={e => setForm({ ...form, customer: e.target.value })} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="proj-start">Start Date *</label>
                <input id="proj-start" className="form-input" type="date" required
                  value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="proj-end">End Date *</label>
                <input id="proj-end" className="form-input" type="date" required
                  value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-footer">
              <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setError(""); setEditing(null); }}>Cancel</button>
              <button id="btn-submit-project" type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving…" : editing ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}