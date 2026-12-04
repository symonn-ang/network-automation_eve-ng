type InfoRowProps = {
  label: string;
  value: string;
};

export default function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-slate-500 dark:text-slate-400">
        {label}
      </span>
      <span className="text-right font-medium text-slate-700 dark:text-slate-200">
        {value}
      </span>
    </div>
  );
}
