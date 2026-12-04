import type { ReactNode } from "react";

type StatCardProps = {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  iconStyle: string;
};

export default function StatCard({
  title,
  value,
  detail,
  icon,
  iconStyle,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <div className={`rounded-lg p-2 ${iconStyle}`}>{icon}</div>
      </div>

      <p className="mt-4 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
        {detail}
      </p>
    </div>
  );
}
