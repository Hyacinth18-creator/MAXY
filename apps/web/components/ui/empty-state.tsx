import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-card border border-dashed border-slate-300 bg-white px-6 text-center">
      <div className="mb-4 rounded-full bg-slate-100 p-3 text-secondary">{icon}</div>
      <h3 className="font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-secondary">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
