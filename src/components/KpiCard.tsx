import { LucideIcon } from "lucide-react";

type KpiCardProps = {
  label: string;
  value: string;
  detail?: string;
  icon: LucideIcon;
};

export function KpiCard({ label, value, detail, icon: Icon }: KpiCardProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-steel dark:text-slate-400">{label}</span>
        <Icon className="h-5 w-5 text-lane" aria-hidden="true" />
      </div>
      <div className="text-2xl font-semibold text-ink dark:text-white">{value}</div>
      {detail ? <p className="mt-1 text-sm text-steel dark:text-slate-400">{detail}</p> : null}
    </section>
  );
}
