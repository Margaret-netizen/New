export function MetricCard({
  label,
  value,
  subtext,
  icon,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="min-w-[140px] flex-1 rounded-2xl border border-[#E6EBE7] bg-white p-4 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary">{label}</span>
        {icon && <span className="rounded-lg bg-sage-light p-1">{icon}</span>}
      </div>
      <p className="text-2xl font-medium text-text-primary">{value}</p>
      {subtext && <p className="mt-1 text-[11px] text-text-muted">{subtext}</p>}
    </div>
  );
}
