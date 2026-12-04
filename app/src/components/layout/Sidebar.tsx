import {
  BookOpen,
  CircleHelp,
  LayoutDashboard,
  Network,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
} from "lucide-react";

type SidebarProps = {
  activePage: string;
  onNavigate: (page: string) => void;
};

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Devices", icon: Network },
  { label: "Read", icon: BookOpen },
  { label: "Create", icon: Plus },
  { label: "Update", icon: RefreshCw },
  { label: "Delete", icon: Trash2 },
];

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:flex">
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6 dark:border-slate-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Network size={22} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">NetAuto</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Network Automation
          </p>
        </div>
      </div>

      <div className="flex-1 px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.label;

            return (
              <button
                key={item.label}
                onClick={() => onNavigate(item.label)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        {/* <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
          <Settings size={18} />
          Settings
        </button>

        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
          <CircleHelp size={18} />
          Help & Support
        </button> */}

        <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Local environment
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">EVE-NG Lab</p>
        </div>
      </div>
    </aside>
  );
}
