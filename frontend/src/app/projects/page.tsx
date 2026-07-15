"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Search, FolderKanban, Calendar } from "lucide-react";
import { projectApi } from "@/lib/api";
import { Project, ProjectRequest } from "@/types";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";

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
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<ProjectRequest>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    projectApi.getAll().then(setProjects).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await projectApi.create(form);
      setShowCreate(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create project");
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
          <button id="btn-create-project" className="btn btn-primary" onClick={() => setShowCreate(true)}>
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

      <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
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
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <div className="empty-state">
                          <FolderKanban size={32} />
                          <h3>No projects found</h3>
                          <p>Create your first project</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((proj) => (
                      <tr key={proj.projectId} onClick={() => setSelected(proj)} style={{ cursor: "pointer" }}>
                        <td><span className="td-code">{proj.projectCode}</span></td>
                        <td className="td-primary">{proj.projectName}</td>
                        <td>{proj.customer}</td>
                        <td><StatusBadge status={proj.status} /></td>
                        <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{proj.startDate}</td>
                        <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{proj.endDate}</td>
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
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "var(--radius-sm)", background: "linear-gradient(135deg, var(--accent), var(--violet))", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FolderKanban size={18} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text-primary)" }}>{selected.projectName}</div>
                  <span className="td-code">{selected.projectCode}</span>
                </div>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            {[
              { label: "Customer", value: selected.customer },
              { label: "Start", value: selected.startDate },
              { label: "End", value: selected.endDate },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 6 }}>
                  {label === "Customer" ? "🤝" : <Calendar size={12} />} {label}
                </span>
                <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{value}</span>
              </div>
            ))}

            <button className="btn btn-secondary btn-sm" style={{ marginTop: 16, width: "100%", justifyContent: "center" }} onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <Modal title="Create New Project" onClose={() => { setShowCreate(false); setError(""); }}>
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="proj-code">Project Code *</label>
                <input id="proj-code" className="form-input" placeholder="NCG" required
                  value={form.projectCode} onChange={e => setForm({ ...form, projectCode: e.target.value })} />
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
              <button type="button" className="btn btn-secondary" onClick={() => { setShowCreate(false); setError(""); }}>Cancel</button>
              <button id="btn-submit-project" type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Creating…" : "Create Project"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
