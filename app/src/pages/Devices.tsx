import {
  Network,
  Router,
  Wifi,
  WifiOff,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import SectionCard from "../components/ui/SectionCard";
import { devices } from "../data/devices";

export default function Devices() {
  const totalDevices = devices.length;

  const onlineDevices = devices.filter(
    (device) => device.status === "Online"
  ).length;

  const offlineDevices = totalDevices - onlineDevices;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page Heading */}
      <section>
        <h1 className="text-2xl font-bold tracking-tight">
          Network Devices
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          View and monitor all registered network devices.
        </p>
      </section>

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
      </section>

      {/* Device List */}
      <SectionCard
        title="Registered Devices"
        description="Devices configured in your EVE-NG lab"
      >
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {devices.map((device) => (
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
          ))}
        </div>
      </SectionCard>

      <p className="text-xs text-slate-400 dark:text-slate-500">
        Device information currently comes from sample frontend data.
        Live device monitoring will be connected to the backend later.
      </p>
    </div>
  );
}
