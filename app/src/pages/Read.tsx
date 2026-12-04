import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import {
  Network,
  Route,
  Layers,
  FileText,
  Play,
  LoaderCircle,
} from "lucide-react";

import api from "../api/axios";
import { devices } from "../data/devices";
import type { Device } from "../types/device";

type ReadOperation =
  | "interfaces"
  | "routing"
  | "vlans"
  | "backup";

export type ReadResponse = {
  success: boolean;
  device: string;
  operation: string;
  output: string;
  message?: string;
};

const operations = [
  {
    id: "interfaces" as ReadOperation,
    title: "Interface Status",
    description: "View interface names, IP addresses, and status.",
    icon: Network,
  },
  {
    id: "routing" as ReadOperation,
    title: "Routing Table",
    description: "View routes currently known by the device.",
    icon: Route,
  },
  {
    id: "vlans" as ReadOperation,
    title: "VLAN Database",
    description: "View configured VLANs on the switch.",
    icon: Layers,
  },
  {
    id: "backup" as ReadOperation,
    title: "Running Config Backup",
    description: "Save a copy of the device's running configuration.",
    icon: FileText,
  },
];

type ReadProps = {
  result: ReadResponse | null;
  onResultChange: (result: ReadResponse | null) => void;
};

export default function Read({ result, onResultChange }: ReadProps) {
  const [selectedDevice, setSelectedDevice] = useState<Device>(devices[0]);
  const [selectedOperation, setSelectedOperation] =
    useState<ReadOperation | null>(null);

  // const [result, setResult] = useState<ReadResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isSwitch = selectedDevice.role === "switch";

  const operationRef = useRef<HTMLDivElement>(null);

  // Detect clicks outside the operation area.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        operationRef.current &&
        !operationRef.current.contains(event.target as Node)
      ) {
        setSelectedOperation(null);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Execute Read operation through Flask.
  const handleRead = async () => {
    if (!selectedOperation || loading) return;

    const deviceName = selectedDevice.name;
    const operation = selectedOperation;

    setLoading(true);
    setError("");
    onResultChange(null);

    try {
      const response = await api.post<ReadResponse>("/read", {
        device: deviceName,
        operation: operation,
      });

      onResultChange(response.data);

    } catch (err: unknown) {
      console.error("Read operation failed:", err);

      if (isAxiosError<{ message?: string }>(err)) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to communicate with the Flask API."
        );
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold">Read Operations</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Retrieve information from your network devices.
        </p>
      </div>

      {/* Device selection */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-semibold">Select Device</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose which device you want to inspect.
        </p>

        <select
          value={selectedDevice.name}
          onChange={(e) => {
            const device = devices.find(
              (d) => d.name === e.target.value
            );

            if (device) {
              setSelectedDevice(device);
              setSelectedOperation(null);
              onResultChange(null);
              setError("");
            }
          }}
          className="mt-4 w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
        >
          {devices.map((device) => (
            <option key={device.name} value={device.name}>
              {device.name} — {device.ip}
            </option>
          ))}
        </select>
      </section>

      {/* Operation selection */}
      <div ref={operationRef}>
        <section>
          <div className="mb-3">
            <h2 className="font-semibold">Choose an Operation</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Select the information you want to retrieve.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {operations.map((operation) => {
              const Icon = operation.icon;
              const isSelected =
                selectedOperation === operation.id;

              const isDisabled =
                operation.id === "vlans" && !isSwitch;

              return (
                <button
                  key={operation.id}
                  disabled={isDisabled || loading}
                  onClick={() => {
                    setSelectedOperation((current) =>
                      current === operation.id
                        ? null
                        : operation.id
                    );
                    onResultChange(null);
                    setError("");
                  }}
                  className={`cursor-pointer rounded-xl border p-5 text-left transition ${isSelected
                    ? "border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/40"
                    : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                    } ${isDisabled
                      ? "cursor-not-allowed opacity-40"
                      : ""
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                      <Icon size={20} />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        {operation.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {operation.description}
                      </p>

                      {isDisabled && (
                        <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                          Available for switches only
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Execute button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleRead}
            disabled={!selectedOperation || loading}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Play size={16} />
            )}

            {loading ? "Executing..." : "Run Read Operation"}
          </button>
        </div>
      </div>

      {/* Results panel */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 p-5 dark:border-slate-800">
          <h2 className="font-semibold">Operation Results</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Device output will appear here.
          </p>
        </div>

        <div className="p-5">

          {/* Initial state */}
          {!result && !error && !loading && (
            <div className="py-8 text-center text-sm text-slate-400">
              Select a read operation to get started.
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex items-center justify-center gap-3 py-8 text-sm text-blue-600 dark:text-blue-400">
              <LoaderCircle size={20} className="animate-spin" />
              Connecting to {selectedDevice.name}...
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
              <p className="font-semibold">
                Operation Failed
              </p>
              <p className="mt-1">{error}</p>
            </div>
          )}

          {/* Successful result */}
          {result && !loading && (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium">
                  {result.device} —{" "}
                  {operations.find(
                    (op) => op.id === result.operation
                  )?.title}
                </p>

                <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                  Operation completed successfully.
                </p>
              </div>

              <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {result.output}
              </pre>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
