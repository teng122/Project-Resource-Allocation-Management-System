"use client";

import { useEffect, useState } from "react";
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
import { BarChart3, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { reportApi } from "@/lib/api";
import {
  UtilizationReportResponse,
  AvailableResourceResponse,
  OverloadedReportResponse,
} from "@/types";
import WorkloadBar from "@/components/WorkloadBar";

type Tab = "utilization" | "available" | "overloaded";

function getBarColor(v: number) {
  if (v >= 90) return "#ef4444";
  if (v >= 70) return "#f59e0b";
  return "#6366f1";
}

export default function ReportsPage() {
  const [tab, setTab] = useState<Tab>("utilization");
  const [util, setUtil] = useState<UtilizationReportResponse[]>([]);
  const [avail, setAvail] = useState<AvailableResourceResponse[]>([]);
  const [overloaded, setOverloaded] = useState<OverloadedReportResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([reportApi.utilization(), reportApi.available(), reportApi.overloaded()])
      .then(([u, a, o]) => { setUtil(u); setAvail(a); setOverloaded(o); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const chartData = util.map((r) => ({
    name: r.employeeName.split(" ").slice(-1)[0],
    fullName: r.employeeName,
    allocation: r.totalAllocation,
  }));

  return (
    <>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h2>Reports &amp; Analytics</h2>
            <p>Monitor utilization, availability, and overloaded resources</p>
          </div>
          <button id="btn-refresh-reports" className="btn btn-secondary" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon indigo"><BarChart3 size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Tracked Employees</div>
            <div className="stat-value">{util.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><CheckCircle2 size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Available</div>
            <div className="stat-value">{avail.length}</div>
            <div className="stat-sub">Allocation &lt; 100%</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><AlertTriangle size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Overloaded</div>
            <div className="stat-value">{overloaded.length}</div>
            <div className="stat-sub">Allocation &gt; 90%</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber"><BarChart3 size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Avg Utilization</div>
            <div className="stat-value">
              {util.length > 0
                ? `${Math.round(util.reduce((s, r) => s + r.totalAllocation, 0) / util.length)}%`
                : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        <button id="tab-utilization" className={`tab-btn ${tab === "utilization" ? "active" : ""}`} onClick={() => setTab("utilization")}>
          <BarChart3 size={14} /> Utilization
        </button>
        <button id="tab-available" className={`tab-btn ${tab === "available" ? "active" : ""}`} onClick={() => setTab("available")}>
          <CheckCircle2 size={14} /> Available Resources
        </button>
        <button id="tab-overloaded" className={`tab-btn ${tab === "overloaded" ? "active" : ""}`} onClick={() => setTab("overloaded")}>
          <AlertTriangle size={14} /> Overloaded
        </button>
      </div>

      {loading ? (
        <div className="loading-center"><div className="loading-spinner" /></div>
      ) : (
        <>
          {/* Utilization */}
          {tab === "utilization" && (
            <div className="report-grid">
              {/* Bar Chart */}
              <div className="chart-card">
                <div className="chart-title"><BarChart3 size={16} style={{ color: "var(--accent)" }} /> Employee Utilization Chart</div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={chartData} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: "#0f1629", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#f1f5f9" }}
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(v: any, _: any, item: any) => [`${v}%`, item?.payload?.fullName ?? ""]}
                      />
                      <Bar dataKey="allocation" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, i) => (
                          <Cell key={i} fill={getBarColor(entry.allocation)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="empty-state"><p>No utilization data</p></div>
                )}
              </div>

              {/* Table */}
              <div className="table-container">
                <div className="table-toolbar">
                  <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>Utilization Details</span>
                  <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{util.length} employees</span>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Employee</th>
                      <th>Total Allocation</th>
                      <th style={{ width: 200 }}>Workload</th>
                    </tr>
                  </thead>
                  <tbody>
                    {util.length === 0 ? (
                      <tr><td colSpan={4}><div className="empty-state"><p>No data</p></div></td></tr>
                    ) : (
                      util
                        .sort((a, b) => b.totalAllocation - a.totalAllocation)
                        .map((r, i) => (
                          <tr key={r.employeeId}>
                            <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{i + 1}</td>
                            <td className="td-primary">{r.employeeName}</td>
                            <td>
                              <span style={{ fontWeight: 700, fontSize: 16, color: getBarColor(r.totalAllocation) }}>{r.totalAllocation}%</span>
                            </td>
                            <td><WorkloadBar value={r.totalAllocation} showLabel={false} /></td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Available */}
          {tab === "available" && (
            <>
              {avail.length === 0 ? (
                <div className="empty-state">
                  <CheckCircle2 size={36} />
                  <h3>No available resources</h3>
                  <p>All employees are at 100% capacity</p>
                </div>
              ) : (
                <div className="available-grid">
                  {avail
                    .sort((a, b) => b.availablePercent - a.availablePercent)
                    .map((r) => (
                      <div key={r.employeeId} className="available-card">
                        <div className="available-card-header">
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #10b981, #059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                              {r.employeeName.charAt(0)}
                            </div>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{r.employeeName}</div>
                              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>ID: {r.employeeId}</div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--success)" }}>{r.availablePercent}%</div>
                            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>available</div>
                          </div>
                        </div>
                        <WorkloadBar value={100 - r.availablePercent} />
                      </div>
                    ))}
                </div>
              )}
            </>
          )}

          {/* Overloaded */}
          {tab === "overloaded" && (
            <>
              {overloaded.length > 0 && (
                <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                  <AlertTriangle size={16} />
                  {overloaded.length} employee{overloaded.length > 1 ? "s are" : " is"} operating above 90% capacity. Consider rebalancing workloads.
                </div>
              )}
              {overloaded.length === 0 ? (
                <div className="empty-state">
                  <CheckCircle2 size={36} />
                  <h3>No overloaded employees</h3>
                  <p>All employees have allocation ≤ 90%</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {overloaded
                    .sort((a, b) => b.totalAllocation - a.totalAllocation)
                    .map((r) => (
                      <div key={r.employeeId} className="overloaded-card">
                        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--danger-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <AlertTriangle size={20} color="var(--danger)" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-primary)", marginBottom: 8 }}>{r.employeeName}</div>
                          <WorkloadBar value={r.totalAllocation} />
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontSize: 26, fontWeight: 700, color: "var(--danger)" }}>{r.totalAllocation}%</div>
                          <span className="badge badge-danger">Overloaded</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
