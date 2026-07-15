type Status = "ACTIVE" | "PLANNING" | "COMPLETED" | string;

const statusMap: Record<string, { cls: string; dot: string }> = {
  ACTIVE:    { cls: "badge badge-active",    dot: "var(--success)" },
  PLANNING:  { cls: "badge badge-planning",  dot: "var(--accent)" },
  COMPLETED: { cls: "badge badge-completed", dot: "var(--text-muted)" },
};

export default function StatusBadge({ status }: { status: Status }) {
  const cfg = statusMap[status] ?? { cls: "badge", dot: "var(--text-muted)" };
  return (
    <span className={cfg.cls}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: cfg.dot,
          display: "inline-block",
          flexShrink: 0,
        }}
      />
      {status}
    </span>
  );
}
