"use client";

import { useEffect, useState } from "react";
import { Users, FolderKanban, Activity, AlertTriangle, TrendingUp, GitBranch } from "lucide-react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { employeeApi, projectApi, reportApi } from "@/lib/api";
import { Employee, Project, UtilizationReportResponse } from "@/types";
import WorkloadBar from "@/components/WorkloadBar";

function getBarColor(v: number) {
  if (v >= 90) return "#ef4444";
  if (v >= 70) return "#f59e0b";
  return "#6366f1";
}

export default function DashboardPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [utilization, setUtilization] = useState<UtilizationReportResponse[]>([]);
  const [overloadedCount, setOverloadedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      employeeApi.getAll(),
      projectApi.getAll(),
      reportApi.utilization(),
      reportApi.overloaded(),
    ])
      .then(([emps, projs, util, overloaded]) => {
        setEmployees(emps);
        setProjects(projs);
        setUtilization(util);
        setOverloadedCount(overloaded.length);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const activeProjects = projects.filter((p) => p.status === "ACTIVE").length;

  // Cập nhật cách tính Average Utilization an toàn
  const avgUtil =
    utilization.length > 0
      ? Math.round(
          utilization.reduce((sum, item) => sum + (item.totalAllocation || 0), 0) / utilization.length
        )
      : 0;

  // Lấy top 8 nhân viên có tải trọng cao nhất ở các dự án Active để vẽ biểu đồ
  const chartData = [...utilization]
    .sort((a, b) => b.totalAllocation - a.totalAllocation) // Sắp xếp giảm dần để biểu đồ đẹp hơn
    .slice(0, 8)
    .map((r) => ({
      name: r.employeeName.split(" ").slice(-1)[0], // Lấy tên chính (từ cuối cùng)
      allocation: r.totalAllocation,
    }));

  return (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of resource allocation and project status</p>
      </div>

      {loading ? (
        <div className="loading-spinner" />
      ) : (
        <>
          {/* Stat Cards */}
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-icon indigo"><Users size={24} /></div>
              <div className="stat-info">
                <div className="stat-label">Total Employees</div>
                <div className="stat-value">{employees.length}</div>
                <div className="stat-sub">Across all departments</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon violet"><FolderKanban size={24} /></div>
              <div className="stat-info">
                <div className="stat-label">Active Projects</div>
                <div className="stat-value">{activeProjects}</div>
                <div className="stat-sub">of {projects.length} total</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green"><TrendingUp size={24} /></div>
              <div className="stat-info">
                <div className="stat-label">Avg Utilization</div>
                <div className="stat-value">{avgUtil}%</div>
                <div className="stat-sub">Team capacity usage</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon red"><AlertTriangle size={24} /></div>
              <div className="stat-info">
                <div className="stat-label">Overloaded</div>
                <div className="stat-value">{overloadedCount}</div>
                <div className="stat-sub">Allocation &gt; 90%</div>
              </div>
            </div>
          </div>

          {/* Dashboard Grid */}
          <div className="dashboard-grid">
            {/* Utilization Chart */}
            <div className="chart-card">
              <div className="chart-title">
                <Activity size={16} style={{ color: "var(--accent)" }} />
                Team Utilization
              </div>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "#0f1629", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#f1f5f9" }}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      formatter={(v: any) => [`${v}%`, "Allocation"]}
                    />
                    <Bar dataKey="allocation" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={getBarColor(entry.allocation)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state"><p>No allocation data yet</p></div>
              )}
            </div>

            {/* Recent Employees */}
            <div className="chart-card">
              <div className="chart-title">
                <Users size={16} style={{ color: "var(--accent)" }} />
                Recent Employees
              </div>
              {employees.slice(0, 5).map((emp) => (
                <div key={emp.employeeId} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--violet))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 13, fontWeight: 700, color: "#fff" }}>
                    {emp.fullName.charAt(0)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{emp.fullName}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{emp.role} · {emp.department}</div>
                  </div>
                  <span className="td-code">{emp.employeeCode}</span>
                </div>
              ))}
              {employees.length === 0 && (
                <div className="empty-state" style={{ padding: "24px 0" }}>
                  <p>No employees yet</p>
                </div>
              )}
              <Link href="/employees" className="btn btn-secondary btn-sm" style={{ marginTop: 8, display: "inline-flex" }}>
                View all →
              </Link>
            </div>

            {/* Projects */}
            <div className="chart-card">
              <div className="chart-title">
                <FolderKanban size={16} style={{ color: "var(--accent)" }} />
                Projects Overview
              </div>
              {projects.slice(0, 5).map((proj) => (
                <div key={proj.projectId} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{proj.projectName}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{proj.customer}</div>
                  </div>
                  <span className={`badge badge-${proj.status.toLowerCase()}`}>{proj.status}</span>
                </div>
              ))}
              {projects.length === 0 && (
                <div className="empty-state" style={{ padding: "24px 0" }}><p>No projects yet</p></div>
              )}
              <Link href="/projects" className="btn btn-secondary btn-sm" style={{ marginTop: 8, display: "inline-flex" }}>
                View all →
              </Link>
            </div>

            {/* Quick Links */}
            <div className="chart-card">
              <div className="chart-title">
                <GitBranch size={16} style={{ color: "var(--accent)" }} />
                Quick Actions
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { href: "/employees", label: "➕ Add Employee", desc: "Register a new team member" },
                  { href: "/projects", label: "🗂 Add Project", desc: "Create a new project" },
                  { href: "/allocations", label: "⚡ Allocate Resource", desc: "Assign employee to project" },
                  { href: "/reports", label: "📊 View Reports", desc: "Utilization & availability" },
                ].map(({ href, label, desc }) => (
                  <Link key={href} href={href} style={{ display: "block", padding: "12px 14px", background: "var(--bg-input)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", textDecoration: "none", transition: "all 0.2s" }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border)")}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{desc}</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
