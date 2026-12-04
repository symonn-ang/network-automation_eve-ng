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
import api from "../api/axios";
import StatCard from "../components/dashboard/StatCard";
import QuickAction from "../components/dashboard/QuickAction";
import InfoRow from "../components/dashboard/InfoRow";
import DeviceList from "../components/dashboard/DeviceList";
import SectionCard from "../components/ui/SectionCard";

import type { Device } from "../types/device";

type DashboardProps = {
  onNavigate: (page: string) => void;
  devices: Device[];
  devicesLoading: boolean;
  devicesError: string;
  onRefreshDevices: () => void;
};

export default function Dashboard({
  onNavigate,
  devices,
  devicesLoading,
  devicesError,
  onRefreshDevices,
}: DashboardProps) {
  const totalDevices = devices.length;

  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineDevices = devices.filter(
    (device) => device.status === "Offline"
  ).length;

  const apiStatus = devicesError
    ? "Unavailable"
    : devicesLoading
      ? "Checking..."
      : devices.length > 0
        ? "Connected"
        : "Waiting";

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

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onRefreshDevices}
            disabled={devicesLoading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw
              size={17}
              className={devicesLoading ? "animate-spin" : ""}
            />
            {devicesLoading ? "Checking..." : "Refresh Status"}
          </button>

          <button
            onClick={async () => {
              try {
                await api.post("/open-cli");
              } catch (error) {
                console.error("Unable to open CLI:", error);
                alert("Unable to open Command Prompt.");
              }
            }}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Activity size={17} />
            Open CLI
          </button>
        </div>
      </section>

      {devicesError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300">
          {devicesError}
        </div>
      )}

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
          value={devicesLoading && devices.length === 0 ? "..." : String(onlineDevices)}
          detail="Reachable via SSH"
          icon={<Wifi size={20} />}
          iconStyle="bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"
        />

        <StatCard
          title="Offline Devices"
          value={devicesLoading && devices.length === 0 ? "..." : String(offlineDevices)}
          detail="Not reachable via SSH"
          icon={<WifiOff size={20} />}
          iconStyle="bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400"
        />

        <StatCard
          title="Automation Status"
          value={apiStatus}
          detail="Flask backend API"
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
            <InfoRow label="Backend API" value={apiStatus} />

            <div
              className={`flex items-center gap-2 rounded-lg p-3 text-xs ${devicesError
                  ? "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                  : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                }`}
            >
              <ShieldCheck size={16} />
              {devicesError
                ? "Unable to retrieve live device status."
                : "Device status is checked through SSH."}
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
