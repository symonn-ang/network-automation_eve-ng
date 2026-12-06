import { useState } from "react";
import { Terminal, Wifi, WifiOff, LoaderCircle } from "lucide-react";
import { isAxiosError } from "axios";

import api from "../api/axios";
import type { Device } from "../types/device";

type SshTerminalProps = {
    devices: Device[];
};

export default function SshTerminal({ devices }: SshTerminalProps) {
    const [selectedDevice, setSelectedDevice] = useState("R1");
    const [connecting, setConnecting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    const handleConnect = async () => {
        setConnecting(true);
        setMessage("");
        setError(false);

        try {
            const response = await api.post("/ssh/connect", {
                device: selectedDevice,
            });

            setMessage(response.data.message);
        } catch (err) {
            console.error("SSH connection failed:", err);

            setError(true);

            if (isAxiosError<{ message?: string }>(err)) {
                setMessage(
                    err.response?.data?.message || "Unable to start SSH connection."
                );
            } else {
                setMessage("An unexpected error occurred.");
            }
        } finally {
            setConnecting(false);
        }
    };

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <section>
                <h1 className="text-2xl font-bold tracking-tight">
                    SSH Terminal
                </h1>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Establish a direct SSH connection to your network devices.
                </p>
            </section>

            <section className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                        <Terminal size={22} />
                    </div>

                    <div>
                        <h2 className="font-semibold">Device Connection</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Select a device to start an SSH session.
                        </p>
                    </div>
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="ssh-device"
                        className="text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                        Select Device
                    </label>

                    <select
                        id="ssh-device"
                        value={selectedDevice}
                        onChange={(event) => {
                            setSelectedDevice(event.target.value);
                            setMessage("");
                        }}
                        disabled={connecting || devices.length === 0}
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                        {devices.map((device) => (
                            <option key={device.name} value={device.name}>
                                {device.name} — {device.ip}
                            </option>
                        ))}
                    </select>
                </div>

                {devices.length === 0 && (
                    <p className="mt-3 text-sm text-rose-500">
                        No devices available. Make sure your Flask API is running.
                    </p>
                )}

                <div className="mt-5 flex items-center justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Selected device
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                            {devices.find((device) => device.name === selectedDevice)?.name
                                || "None selected"}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {devices.find((device) => device.name === selectedDevice)?.status === "Online" ? (
                            <>
                                <Wifi size={16} className="text-emerald-500" />
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    Online
                                </span>
                            </>
                        ) : (
                            <>
                                <WifiOff size={16} className="text-slate-400" />
                                <span className="text-xs font-medium text-slate-500">
                                    Offline / Unknown
                                </span>
                            </>
                        )}
                    </div>
                </div>

                <button
                    onClick={handleConnect}
                    disabled={connecting || devices.length === 0}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {connecting ? (
                        <>
                            <LoaderCircle size={18} className="animate-spin" />
                            Connecting...
                        </>
                    ) : (
                        <>
                            <Terminal size={18} />
                            Connect via SSH
                        </>
                    )}
                </button>

                {message && (
                    <div
                        className={`mt-4 rounded-lg border p-3 text-sm ${error
                                ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                            }`}
                    >
                        {message}
                    </div>
                )}
            </section>

            <section className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50">
                <h3 className="text-sm font-semibold">Connection Information</h3>

                <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                    <li>• A separate Windows CMD window will open.</li>
                    <li>• Enter your device password when prompted.</li>
                    <li>• You can execute Cisco IOS commands directly.</li>
                    <li>• Closing the SSH session will close the CMD window.</li>
                </ul>
            </section>
        </div>
    );
}
