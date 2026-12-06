import { Router } from "lucide-react";
import type { Device } from "../../types/device";
import SectionCard from "../ui/SectionCard";

type DeviceListProps = {
  devices: Device[];
  onViewAll: () => void;
};

export default function DeviceList({
  devices,
  onViewAll,
}: DeviceListProps) {
  return (
    <SectionCard
      title="Network Devices"
      description="Your registered EVE-NG devices"
      action={
        <button
          onClick={onViewAll}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          View all
        </button>
      }
      className="xl:col-span-2"
    >
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {devices.slice(0, 4).map((device) => (
          <div
            key={device.name}
            className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Router size={20} />
              </div>

              <div>
                <p className="text-sm font-semibold">{device.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {device.type}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {device.ip}
              </span>

              <span
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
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
  );
}
