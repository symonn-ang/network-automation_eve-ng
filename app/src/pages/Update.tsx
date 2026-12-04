import { useEffect, useRef, useState } from "react";
import {
    Router,
    Network,
    Play,
    LoaderCircle,
} from "lucide-react";
import { isAxiosError } from "axios";

import api from "../api/axios";
import { devices } from "../data/devices";
import type { Device } from "../types/device";

type UpdateOperation = "loopback" | "interface";

export type UpdateResponse = {
    success: boolean;
    device: string;
    operation: string;
    message: string;
    output: string;
};

export type UpdateInputs = {
    device: string;
    operation: UpdateOperation | null;
    loopbackNumber: string;
    loopbackIp: string;
    loopbackMask: string;
    interfaceName: string;
    interfaceStatus: "no shutdown" | "shutdown";
};

type UpdateProps = {
    savedInputs: UpdateInputs;
    onInputsChange: (inputs: UpdateInputs) => void;
    savedResult: UpdateResponse | null;
    onResultChange: (result: UpdateResponse | null) => void;
};

const operations = [
    {
        id: "loopback" as UpdateOperation,
        title: "Update Loopback IP",
        description: "Change the IP address of an existing Loopback interface.",
        icon: Router,
    },
    {
        id: "interface" as UpdateOperation,
        title: "Update Interface Status",
        description: "Enable or disable a network interface.",
        icon: Network,
    },
];

export default function Update({
    savedInputs,
    onInputsChange,
    savedResult,
    onResultChange,
}: UpdateProps) {
    const [selectedDevice, setSelectedDevice] = useState<Device>(
        devices.find((d) => d.name === savedInputs.device) || devices[0]
    );

    const [selectedOperation, setSelectedOperation] =
        useState<UpdateOperation | null>(savedInputs.operation);

    // Loopback fields
    const [loopbackNumber, setLoopbackNumber] = useState(
        savedInputs.loopbackNumber
    );
    const [loopbackIp, setLoopbackIp] = useState(savedInputs.loopbackIp);
    const [loopbackMask, setLoopbackMask] = useState(savedInputs.loopbackMask);

    // Interface fields
    const [interfaceName, setInterfaceName] = useState(
        savedInputs.interfaceName
    );
    const [interfaceStatus, setInterfaceStatus] =
        useState<"no shutdown" | "shutdown">(savedInputs.interfaceStatus);

    // API result states
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const operationRef = useRef<HTMLDivElement>(null);

    // Save input values whenever they change.
    useEffect(() => {
        onInputsChange({
            device: selectedDevice.name,
            operation: selectedOperation,
            loopbackNumber,
            loopbackIp,
            loopbackMask,
            interfaceName,
            interfaceStatus,
        });
    }, [
        selectedDevice,
        selectedOperation,
        loopbackNumber,
        loopbackIp,
        loopbackMask,
        interfaceName,
        interfaceStatus,
        onInputsChange,
    ]);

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

    const handleUpdate = async () => {
        if (!selectedOperation || loading) return;

        setError("");

        let payload: Record<string, string> = {
            device: selectedDevice.name,
        };

        if (selectedOperation === "loopback") {
            if (!loopbackNumber || !loopbackIp.trim() || !loopbackMask.trim()) {
                setError("Please fill in all Loopback fields.");
                return;
            }

            payload = {
                ...payload,
                operation: "loopback-ip",
                loopbackNumber,
                ipAddress: loopbackIp.trim(),
                subnetMask: loopbackMask.trim(),
            };
        }

        if (selectedOperation === "interface") {
            if (!interfaceName.trim()) {
                setError("Please enter an interface name.");
                return;
            }

            payload = {
                ...payload,
                operation: "interface-state",
                interfaceName: interfaceName.trim(),
                state: interfaceStatus,
            };
        }

        try {
            setLoading(true);

            const response = await api.post<UpdateResponse>(
                "/update",
                payload
            );

            onResultChange(response.data);

        } catch (err: unknown) {
            console.error("Update operation failed:", err);

            if (isAxiosError<UpdateResponse>(err)) {
                const responseData = err.response?.data;

                if (responseData) {
                    onResultChange(responseData);
                    setError(
                        responseData.message || "Update operation failed."
                    );
                } else {
                    setError(
                        err.message || "Could not connect to the backend."
                    );
                }
            } else {
                setError("An unexpected error occurred.");
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800";

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            {/* Page heading */}
            <div>
                <h1 className="text-2xl font-bold">Update Operations</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Modify existing configurations on your network devices.
                </p>
            </div>

            {/* Device selection */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-semibold">Select Device</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose the device you want to update.
                </p>

                <select
                    value={selectedDevice.name}
                    disabled={loading}
                    onChange={(e) => {
                        const device = devices.find(
                            (d) => d.name === e.target.value
                        );

                        if (device) {
                            setSelectedDevice(device);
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

            {/* Operation selection and fields */}
            <div ref={operationRef}>
                <section>
                    <div className="mb-3">
                        <h2 className="font-semibold">Choose an Operation</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Select what you want to update.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {operations.map((operation) => {
                            const Icon = operation.icon;
                            const isSelected =
                                selectedOperation === operation.id;

                            return (
                                <button
                                    key={operation.id}
                                    disabled={loading}
                                    onClick={() => {
                                        setSelectedOperation((current) =>
                                            current === operation.id
                                                ? null
                                                : operation.id
                                        );
                                        setError("");
                                    }}
                                    className={`cursor-pointer rounded-xl border p-5 text-left transition ${
                                        isSelected
                                            ? "border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/40"
                                            : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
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
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Operation fields */}
                {selectedOperation && (
                    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="font-semibold">
                            {selectedOperation === "loopback"
                                ? "Loopback Interface Details"
                                : "Interface Status Details"}
                        </h2>

                        {selectedOperation === "loopback" ? (
                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="text-sm font-medium">
                                        Loopback Number
                                    </label>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={loopbackNumber}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setLoopbackNumber(
                                                e.target.value.replace(/\D/g, "")
                                            )
                                        }
                                        placeholder="e.g. 10"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">
                                        New IP Address
                                    </label>
                                    <input
                                        value={loopbackIp}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setLoopbackIp(e.target.value)
                                        }
                                        placeholder="e.g. 10.10.10.2"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">
                                        New Subnet Mask
                                    </label>
                                    <input
                                        value={loopbackMask}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setLoopbackMask(e.target.value)
                                        }
                                        placeholder="e.g. 255.255.255.255"
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-sm font-medium">
                                        Interface Name
                                    </label>
                                    <input
                                        value={interfaceName}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setInterfaceName(e.target.value)
                                        }
                                        placeholder="e.g. GigabitEthernet0/1"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">
                                        Interface Status
                                    </label>
                                    <select
                                        value={interfaceStatus}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setInterfaceStatus(
                                                e.target.value as
                                                    | "no shutdown"
                                                    | "shutdown"
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        <option value="no shutdown">
                                            Enable Interface
                                        </option>
                                        <option value="shutdown">
                                            Disable Interface
                                        </option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </section>
                )}
            </div>

            {/* Execute button */}
            <div className="flex justify-end">
                <button
                    onClick={(event) => {
                        event.stopPropagation();
                        handleUpdate();
                    }}
                    disabled={!selectedOperation || loading}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                        <Play size={16} />
                    )}
                    {loading ? "Updating..." : "Run Update Operation"}
                </button>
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
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                            <LoaderCircle size={18} className="animate-spin" />
                            Connecting to {selectedDevice.name}...
                        </div>
                    ) : error ? (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
                            <p className="text-sm font-medium text-red-700 dark:text-red-400">
                                {error}
                            </p>
                            {savedResult?.output && (
                                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs text-slate-700 dark:text-slate-300">
                                    {savedResult.output}
                                </pre>
                            )}
                        </div>
                    ) : savedResult ? (
                        <div
                            className={`rounded-lg p-4 ${
                                savedResult.success
                                    ? "bg-green-50 dark:bg-green-950/30"
                                    : "bg-red-50 dark:bg-red-950/30"
                            }`}
                        >
                            <p
                                className={`text-sm font-semibold ${
                                    savedResult.success
                                        ? "text-green-700 dark:text-green-400"
                                        : "text-red-700 dark:text-red-400"
                                }`}
                            >
                                {savedResult.device} — {savedResult.message}
                            </p>

                            {savedResult.output && (
                                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg bg-slate-100 p-3 text-xs text-slate-800 dark:bg-slate-950 dark:text-slate-300">
                                    {savedResult.output}
                                </pre>
                            )}
                        </div>
                    ) : (
                        <div className="py-8 text-center text-sm text-slate-400">
                            Select an update operation to get started.
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
