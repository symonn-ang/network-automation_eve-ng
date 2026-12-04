import {
  Network,
  Router,
  Wifi,
  WifiOff,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import SectionCard from "../components/ui/SectionCard";

import type { Device } from "../types/device";

type DevicesProps = {
  devices: Device[];
  devicesLoading: boolean;
  devicesError: string;
  onRefreshDevices: () => void;
};

export default function Devices({
  devices,
  devicesLoading,
  devicesError,
  onRefreshDevices,
}: DevicesProps) {
  const totalDevices = devices.length;

  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineDevices = devices.filter(
    (device) => device.status === "Offline"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Network Devices
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View and monitor all registered network devices.
          </p>
        </div>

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
      </section>

      {devicesError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300">
          {devicesError}
        </div>
      )}

      {/* Device Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
      </section>

      {/* Device List */}
      <SectionCard
        title="Registered Devices"
        description="Devices configured in your EVE-NG lab"
      >
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {devices.length > 0 ? (
            devices.map((device) => (
              <div
                key={device.name}
                className="flex flex-col justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                    <Router size={23} />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {device.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                      {device.type}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  <span className="font-mono text-sm text-slate-600 dark:text-slate-300">
                    {device.ip}
                  </span>

                  <span
                    className={`flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      device.status === "Online"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        device.status === "Online"
                          ? "bg-emerald-500"
                          : "bg-rose-500"
                      }`}
                    />
                    {device.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-10 text-center text-sm text-slate-400">
              {devicesLoading
                ? "Checking device connections..."
                : "No device information available."}
            </div>
          )}
        </div>
      </SectionCard>

      <p className="text-xs text-slate-400 dark:text-slate-500">
        Device status is determined by checking SSH connectivity through Netmiko.
      </p>
    </div>
  );
}
