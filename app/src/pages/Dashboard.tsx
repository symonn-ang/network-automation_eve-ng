import {
  Activity,
  BookOpen,
  Clock3,
  Network,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import QuickAction from "../components/dashboard/QuickAction";
import InfoRow from "../components/dashboard/InfoRow";
import DeviceList from "../components/dashboard/DeviceList";
import SectionCard from "../components/ui/SectionCard";

import { devices } from "../data/devices";

type DashboardProps = {
  onNavigate: (page: string) => void;
};

export default function Dashboard({ onNavigate }: DashboardProps) {
  const totalDevices = devices.length;
  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  ).length;
  const offlineDevices = totalDevices - onlineDevices;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Network Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor your devices and manage network configurations.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
          <Activity size={17} />
          Open CLI
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Devices"
          value={String(totalDevices)}
          detail="Registered devices"
          icon={<Network size={20} />}
          iconStyle="bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
        />

        <StatCard
          title="Online Devices"
          value={String(onlineDevices)}
          detail="Reachable devices"
          icon={<Wifi size={20} />}
          iconStyle="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"
        />

        <StatCard
          title="Offline Devices"
          value={String(offlineDevices)}
          detail="Unreachable devices"
          icon={<WifiOff size={20} />}
          iconStyle="bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400"
        />

        <StatCard
          title="Automation Status"
          value="Ready"
          detail="Backend connection pending"
          icon={<Activity size={20} />}
          iconStyle="bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <DeviceList
          devices={devices}
          onViewAll={() => onNavigate("Devices")}
        />

        <SectionCard
          title="Quick Actions"
          description="Manage your network"
        >
          <div className="space-y-2 p-4">
            <QuickAction
              icon={<BookOpen size={18} />}
              label="Read Configuration"
              description="View device information"
              onClick={() => onNavigate("Read")}
            />

            <QuickAction
              icon={<Plus size={18} />}
              label="Create Configuration"
              description="Add routes or Loopbacks"
              onClick={() => onNavigate("Create")}
            />

            <QuickAction
              icon={<RefreshCw size={18} />}
              label="Update Configuration"
              description="Modify existing settings"
              onClick={() => onNavigate("Update")}
            />

            <QuickAction
              icon={<Trash2 size={18} />}
              label="Delete Configuration"
              description="Remove network settings"
              onClick={() => onNavigate("Delete")}
            />
          </div>
        </SectionCard>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Recent Activity">
          <div className="mt-2 flex flex-col items-center px-5 py-8 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
              <Clock3 size={21} />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No activity yet
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              Your automation history will appear here.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="System Information">
          <div className="space-y-4 p-5">
            <InfoRow label="Environment" value="EVE-NG Community" />
            <InfoRow label="Automation" value="Python + Netmiko" />
            <InfoRow label="Frontend" value="React + TypeScript" />
            <InfoRow label="Backend API" value="Not connected yet" />

            <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <ShieldCheck size={16} />
              Device status is currently sample data.
            </div>
          </div>
        </SectionCard>
      </section>

      <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500 sm:flex-row">
        <p>NetAuto · Network Automation CRUD Project</p>
        <p>Built with React, TypeScript & Tailwind CSS</p>
      </footer>
    </div>
  );
}
