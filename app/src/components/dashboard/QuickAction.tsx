import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type QuickActionProps = {
  icon: ReactNode;
  label: string;
  description: string;
  onClick: () => void;
};

export default function QuickAction({
  icon,
  label,
  description,
  onClick,
}: QuickActionProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800"
    >
      <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <ChevronDown
        className="rotate-[-90deg] text-slate-400 dark:text-slate-500"
        size={16}
      />
    </button>
  );
}
