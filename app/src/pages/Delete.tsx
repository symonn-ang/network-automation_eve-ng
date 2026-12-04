import { useEffect, useRef, useState } from "react";
import {
    Router,
    Route,
    Play,
    LoaderCircle,
} from "lucide-react";
import { isAxiosError } from "axios";

import api from "../api/axios";
import { devices } from "../data/devices";
import type { Device } from "../types/device";

export type DeleteOperation = "loopback" | "static-route";

export type DeleteInputs = {
    device: string;
    operation: DeleteOperation | null;
    loopbackNumber: string;
    network: string;
    subnetMask: string;
    nextHop: string;
};

export type DeleteResponse = {
    success: boolean;
    device: string;
    operation: string;
    message: string;
    output: string;
};

type DeleteProps = {
    savedInputs: DeleteInputs;
    onInputsChange: (inputs: DeleteInputs) => void;
    savedResult: DeleteResponse | null;
    onResultChange: (result: DeleteResponse | null) => void;
};

const operations = [
    {
        id: "loopback" as DeleteOperation,
        title: "Delete Loopback Interface",
        description: "Remove an existing loopback interface from the device.",
        icon: Router,
    },
    {
        id: "static-route" as DeleteOperation,
        title: "Delete Static Route",
        description: "Remove a static route from the device routing table.",
        icon: Route,
    },
];

export default function Delete({
    savedInputs,
    onInputsChange,
    savedResult,
    onResultChange,
}: DeleteProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const operationRef = useRef<HTMLDivElement>(null);

    const selectedDevice: Device =
        devices.find((device) => device.name === savedInputs.device) ??
        devices[0];

    const selectedOperation = savedInputs.operation;

    const updateInputs = (updates: Partial<DeleteInputs>) => {
        onInputsChange({
            ...savedInputs,
            ...updates,
        });
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                operationRef.current &&
                !operationRef.current.contains(event.target as Node)
            ) {
                updateInputs({ operation: null });
            }
        };

        document.addEventListener("click", handleClickOutside);

        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, [savedInputs, onInputsChange]);

    const handleDelete = async () => {
        if (!selectedOperation || loading) return;

        setLoading(true);
        setError("");

        try {
            let payload;

            if (selectedOperation === "loopback") {
                payload = {
                    device: selectedDevice.name,
                    operation: "loopback",
                    loopbackNumber: savedInputs.loopbackNumber,
                };
            } else {
                payload = {
                    device: selectedDevice.name,
                    operation: "static-route",
                    network: savedInputs.network,
                    subnetMask: savedInputs.subnetMask,
                    nextHop: savedInputs.nextHop,
                };
            }

            const response = await api.post<DeleteResponse>(
                "/delete",
                payload
            );

            onResultChange(response.data);
        } catch (err) {
            if (isAxiosError<{ message?: string }>(err)) {
                setError(
                    err.response?.data?.message ??
                    "Unable to complete the Delete operation. Please check your connection."
                );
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
                <h1 className="text-2xl font-bold">Delete Operations</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Remove existing configurations from your network devices.
                </p>
            </div>

            {/* Device selection */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-semibold">Select Device</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose the device you want to configure.
                </p>

                <select
                    value={selectedDevice.name}
                    onChange={(e) => {
                        updateInputs({
                            device: e.target.value,
                            operation: null,
                        });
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

            {/* Operation selection, fields, and execute button */}
            <div ref={operationRef}>

                {/* Operation selection */}
                <section>
                    <div className="mb-3">
                        <h2 className="font-semibold">Choose an Operation</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Select what you want to delete.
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
                                    onClick={() =>
                                        updateInputs({
                                            operation:
                                                selectedOperation === operation.id
                                                    ? null
                                                    : operation.id,
                                        })
                                    }
                                    className={`cursor-pointer rounded-xl border p-5 text-left transition ${isSelected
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
                                : "Static Route Details"}
                        </h2>

                        {selectedOperation === "loopback" ? (
                            <div className="mt-4 max-w-sm">
                                <label className="text-sm font-medium">
                                    Loopback Number
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={savedInputs.loopbackNumber}
                                    onChange={(e) =>
                                        updateInputs({
                                            loopbackNumber: e.target.value.replace(/\D/g, ""),
                                        })
                                    }
                                    placeholder="e.g. 10"
                                    className={inputClass}
                                />
                            </div>
                        ) : (
                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="text-sm font-medium">
                                        Destination Network
                                    </label>
                                    <input
                                        value={savedInputs.network}
                                        onChange={(e) =>
                                            updateInputs({ network: e.target.value })
                                        }
                                        placeholder="e.g. 192.168.10.0"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">
                                        Subnet Mask
                                    </label>
                                    <input
                                        value={savedInputs.subnetMask}
                                        onChange={(e) =>
                                            updateInputs({ subnetMask: e.target.value })
                                        }
                                        placeholder="e.g. 255.255.255.0"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">
                                        Next Hop IP
                                    </label>
                                    <input
                                        value={savedInputs.nextHop}
                                        onChange={(e) =>
                                            updateInputs({ nextHop: e.target.value })
                                        }
                                        placeholder="e.g. 192.168.56.1"
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {/* Execute button */}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={(event) => {
                            event.stopPropagation();
                            handleDelete();
                        }}
                        disabled={!selectedOperation || loading}
                        className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                            <Play size={16} />
                        )}
                        {loading ? "Deleting..." : "Run Delete Operation"}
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
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                            <LoaderCircle size={18} className="animate-spin" />
                            Executing Delete operation...
                        </div>
                    ) : error ? (
                        <div className="rounded-lg bg-red-50 p-4 dark:bg-red-950/30">
                            <p className="font-medium text-red-600 dark:text-red-400">
                                Operation Failed
                            </p>
                            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        </div>
                    ) : savedResult ? (
                        <div className="rounded-lg bg-slate-100 p-4 dark:bg-slate-950">
                            <p className={`text-sm font-medium ${savedResult.success
                                    ? "text-green-600 dark:text-green-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}>
                                {savedResult.device} — {savedResult.message}
                            </p>

                            {savedResult.output && (
                                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs text-slate-700 dark:text-slate-300">
                                    {savedResult.output}
                                </pre>
                            )}
                        </div>
                    ) : !selectedOperation ? (
                        <div className="py-8 text-center text-sm text-slate-400">
                            Select a delete operation to get started.
                        </div>
                    ) : (
                        <div className="py-8 text-center text-sm text-slate-400">
                            Select a delete operation to get started.
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
