import { Search, Sun, Moon } from "lucide-react";

type HeaderProps = {
  activePage: string;
  darkMode: boolean;
  onToggleTheme: () => void;
};

export default function Header({
  activePage,
  darkMode,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-8">
      <div>
        <p className="text-xs text-slate-400">
          Network Automation /
        </p>
        <h2 className="text-lg font-semibold">{activePage}</h2>
      </div>

      <div className="flex items-center gap-3">
        {/* <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-400 dark:border-slate-700 sm:flex">
          <Search size={16} />
          Search
          <span className="rounded border border-slate-200 px-1.5 text-xs dark:border-slate-700">
            Ctrl K
          </span>
        </div>   */}

        <button
          onClick={onToggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
          NA
        </div> */}
      </div>
    </header>
  );
}
