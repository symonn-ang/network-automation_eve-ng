import { useEffect, useRef, useState } from "react";
import {
    Router,
    Route,
    Play,
    LoaderCircle,
} from "lucide-react";
import { isAxiosError } from "axios";

import api from "../api/axios";
import type { Device } from "../types/device";

type CreateOperation = "loopback" | "static-route";

export type CreateResponse = {
    success: boolean;
    device: string;
    operation: string;
    message: string;
    output: string;
};

export type CreateInputs = {
    device: string;
    operation: CreateOperation | null;
    loopbackNumber: string;
    loopbackIp: string;
    loopbackMask: string;
    network: string;
    subnetMask: string;
    nextHop: string;
};

type CreateProps = {
    devices: Device[]
    savedInputs: CreateInputs;
    onInputsChange: (inputs: CreateInputs) => void;
    savedResult: CreateResponse | null;
    onResultChange: (result: CreateResponse | null) => void;
};

const operations = [
    {
        id: "loopback" as CreateOperation,
        title: "Create Loopback Interface",
        description: "Create a new loopback interface with an IP address.",
        icon: Router,
    },
    {
        id: "static-route" as CreateOperation,
        title: "Add Static Route",
        description: "Add a static route to the device routing table.",
        icon: Route,
    },
];

export default function Create({
    devices,
    savedInputs,
    onInputsChange,
    savedResult,
    onResultChange,
}: CreateProps) {
    const [selectedDevice, setSelectedDevice] = useState<Device | null>(
        () => devices.find((d) => d.name === savedInputs.device) || devices[0] || null
    );

    const [selectedOperation, setSelectedOperation] =
        useState<CreateOperation | null>(savedInputs.operation);

    // Loopback fields
    const [loopbackNumber, setLoopbackNumber] = useState(
        savedInputs.loopbackNumber
    );
    const [loopbackIp, setLoopbackIp] = useState(savedInputs.loopbackIp);
    const [loopbackMask, setLoopbackMask] = useState(savedInputs.loopbackMask);

    // Static route fields
    const [network, setNetwork] = useState(savedInputs.network);
    const [subnetMask, setSubnetMask] = useState(savedInputs.subnetMask);
    const [nextHop, setNextHop] = useState(savedInputs.nextHop);

    // API result states
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const operationRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (devices.length === 0) return;

        const matchingDevice = devices.find(
            (d) => d.name === selectedDevice?.name
        );

        if (!matchingDevice) {
            const savedDevice = devices.find(
                (d) => d.name === savedInputs.device
            );

            setSelectedDevice(savedDevice || devices[0]);
        }
    }, [devices, selectedDevice?.name, savedInputs.device]);

    // Save input values whenever they change.
    useEffect(() => {
        onInputsChange({
            device: selectedDevice?.name ?? savedInputs.device,
            operation: selectedOperation,
            loopbackNumber,
            loopbackIp,
            loopbackMask,
            network,
            subnetMask,
            nextHop,
        });
    }, [
        selectedDevice,
        selectedOperation,
        loopbackNumber,
        loopbackIp,
        loopbackMask,
        network,
        subnetMask,
        nextHop,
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

    // Send the selected Create operation to Flask.
    const handleCreate = async () => {
        if (!selectedDevice || !selectedOperation || loading) return;

        let payload: Record<string, string> = {
            device: selectedDevice.name,
            operation: selectedOperation,
        };

        if (selectedOperation === "loopback") {
            if (!loopbackNumber || !loopbackIp.trim() || !loopbackMask.trim()) {
                setError("Please fill in all Loopback fields.");
                return;
            }

            payload = {
                ...payload,
                loopbackNumber,
                ipAddress: loopbackIp.trim(),
                subnetMask: loopbackMask.trim(),
            };
        } else {
            if (!network.trim() || !subnetMask.trim() || !nextHop.trim()) {
                setError("Please fill in all Static Route fields.");
                return;
            }

            payload = {
                ...payload,
                network: network.trim(),
                subnetMask: subnetMask.trim(),
                nextHop: nextHop.trim(),
            };
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.post<CreateResponse>(
                "/create",
                payload
            );

            onResultChange(response.data);

        } catch (err: unknown) {
            console.error("Create operation failed:", err);

            if (isAxiosError<CreateResponse>(err)) {
                const responseData = err.response?.data;

                if (responseData) {
                    onResultChange(responseData);
                    setError(
                        responseData.message ||
                        "Create operation failed."
                    );
                } else {
                    setError(
                        err.message ||
                        "Unable to communicate with the Flask API."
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
                <h1 className="text-2xl font-bold">Create Operations</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Create new configurations on your network devices.
                </p>
            </div>

            {/* Device selection */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-semibold">Select Device</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose the device you want to configure.
                </p>

                <select
                    value={selectedDevice?.name ?? ""}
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

                {/* Operation selection */}
                <section>
                    <div className="mb-3">
                        <h2 className="font-semibold">Choose an Operation</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Select what you want to create.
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
                                        IP Address
                                    </label>
                                    <input
                                        value={loopbackIp}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setLoopbackIp(e.target.value)
                                        }
                                        placeholder="e.g. 10.10.10.1"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium">
                                        Subnet Mask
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
                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="text-sm font-medium">
                                        Destination Network
                                    </label>
                                    <input
                                        value={network}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setNetwork(e.target.value)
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
                                        value={subnetMask}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setSubnetMask(e.target.value)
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
                                        value={nextHop}
                                        disabled={loading}
                                        onChange={(e) =>
                                            setNextHop(e.target.value)
                                        }
                                        placeholder="e.g. 192.168.56.1"
                                        className={inputClass}
                                    />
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
                        handleCreate();
                    }}
                    disabled={!selectedDevice || !selectedOperation || loading}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                        <Play size={16} />
                    )}

                    {loading ? "Executing..." : "Run Create Operation"}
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

                    {/* Initial state */}
                    {!savedResult && !error && !loading && (
                        <div className="py-8 text-center text-sm text-slate-400">
                            Select a Create operation to get started.
                        </div>
                    )}

                    {/* Loading state */}
                    {loading && (
                        <div className="flex items-center justify-center gap-3 py-8 text-sm text-blue-600 dark:text-blue-400">
                            <LoaderCircle size={20} className="animate-spin" />
                            Connecting to {selectedDevice?.name ?? ""}...
                        </div>
                    )}

                    {/* Error state */}
                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                            <p className="font-semibold">Operation Failed</p>
                            <p className="mt-1">{error}</p>
                        </div>
                    )}

                    {/* Successful result */}
                    {savedResult && !loading && (
                        <div className="space-y-3">
                            <div>
                                <p className="text-sm font-medium">
                                    {savedResult.device} —{" "}
                                    {operations.find(
                                        (op) => op.id === savedResult.operation
                                    )?.title}
                                </p>

                                <p className={`mt-1 text-xs ${savedResult.success
                                    ? "text-green-600 dark:text-green-400"
                                    : "text-red-600 dark:text-red-400"
                                    }`}>
                                    {savedResult.message}
                                </p>
                            </div>

                            {savedResult.output && (
                                <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                                    {savedResult.output}
                                </pre>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
