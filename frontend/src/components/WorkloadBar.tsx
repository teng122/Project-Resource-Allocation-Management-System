interface WorkloadBarProps {
  value: number; // 0–100
  showLabel?: boolean;
}

function getColor(v: number) {
  if (v >= 90) return "var(--danger)";
  if (v >= 70) return "var(--warning)";
  return "var(--success)";
}

export default function WorkloadBar({ value, showLabel = true }: WorkloadBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  const color = getColor(pct);
  return (
    <div className="workload-bar-container">
      {showLabel && (
        <div className="workload-bar-header">
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Used</span>
          <span style={{ fontSize: 12, fontWeight: 600, color }}>{pct}%</span>
        </div>
      )}
      <div className="workload-bar-track">
        <div
          className="workload-bar-fill"
          style={{ width: `${pct}%`, background: color }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
