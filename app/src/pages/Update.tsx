import { useEffect, useRef, useState } from "react";
import {
    Router,
    Network,
    Play,
} from "lucide-react";

import { devices } from "../data/devices";
import type { Device } from "../types/device";

type UpdateOperation = "loopback" | "interface";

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

export default function Update() {
    const [selectedDevice, setSelectedDevice] = useState<Device>(devices[0]);
    const [selectedOperation, setSelectedOperation] =
        useState<UpdateOperation | null>(null);

    // Loopback fields
    const [loopbackNumber, setLoopbackNumber] = useState("");
    const [loopbackIp, setLoopbackIp] = useState("");
    const [loopbackMask, setLoopbackMask] = useState("");

    // Interface fields
    const [interfaceName, setInterfaceName] = useState("");
    const [interfaceStatus, setInterfaceStatus] =
        useState<"no shutdown" | "shutdown">("no shutdown");

    // Detect clicks outside the operation area
    const operationRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                operationRef.current &&
                !operationRef.current.contains(event.target as Node)
            ) {
                setSelectedOperation(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleUpdate = () => {
        if (!selectedOperation) return;

        console.log({
            device: selectedDevice.name,
            operation: selectedOperation,
            loopbackNumber,
            loopbackIp,
            loopbackMask,
            interfaceName,
            interfaceStatus,
        });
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
                    onChange={(e) => {
                        const device = devices.find(
                            (d) => d.name === e.target.value
                        );

                        if (device) {
                            setSelectedDevice(device);
                            setSelectedOperation(null);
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
                                    onClick={() =>
                                        setSelectedOperation((current) =>
                                            current === operation.id
                                                ? null
                                                : operation.id
                                        )
                                    }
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
                    onClick={handleUpdate}
                    disabled={!selectedOperation}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Play size={16} />
                    Run Update Operation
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
                    {!selectedOperation ? (
                        <div className="py-8 text-center text-sm text-slate-400">
                            Select an update operation to get started.
                        </div>
                    ) : (
                        <div className="rounded-lg bg-slate-100 p-4 dark:bg-slate-950">
                            <p className="text-sm font-medium">
                                {selectedDevice.name} —{" "}
                                {operations.find(
                                    (op) => op.id === selectedOperation
                                )?.title}
                            </p>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                Ready to execute. Backend integration is coming next.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
