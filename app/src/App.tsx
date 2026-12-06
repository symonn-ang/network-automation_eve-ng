import { useCallback, useEffect, useState } from "react";

import api from "./api/axios";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Read from "./pages/Read";
import Create from "./pages/Create";
import Update from "./pages/Update";
import Delete from "./pages/Delete";
import SshTerminal from "./pages/SshTerminal";

import type { Device } from "./types/device";

import type { ReadResponse } from "./pages/Read";
import type {
  CreateInputs,
  CreateResponse,
} from "./pages/Create";
import type {
  UpdateInputs,
  UpdateResponse,
} from "./pages/Update";
import type {
  DeleteInputs,
  DeleteResponse,
} from "./pages/Delete";

const emptyCreateInputs: CreateInputs = {
  device: "R1",
  operation: null,
  loopbackNumber: "",
  loopbackIp: "",
  loopbackMask: "",
  network: "",
  subnetMask: "",
  nextHop: "",
};

const emptyUpdateInputs: UpdateInputs = {
  device: "R1",
  operation: null,
  loopbackNumber: "",
  loopbackIp: "",
  loopbackMask: "",
  interfaceName: "",
  interfaceStatus: "no shutdown",
};

const emptyDeleteInputs: DeleteInputs = {
  device: "R1",
  operation: null,
  loopbackNumber: "",
  network: "",
  subnetMask: "",
  nextHop: "",
};

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  // Stores live device information from the Flask API.
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [devicesError, setDevicesError] = useState("");

  // Fetches the latest device status from Flask.
  const fetchDevices = useCallback(async () => {
    setDevicesLoading(true);
    setDevicesError("");

    try {
      const response = await api.get<{
        success: boolean;
        devices: Device[];
      }>("/devices");

      setDevices(response.data.devices);
    } catch (error) {
      console.error("Failed to fetch devices:", error);

      setDevicesError(
        "Unable to retrieve device information. Make sure the Flask API is running."
      );
    } finally {
      setDevicesLoading(false);
    }
  }, []);

  // Fetch device statuses when the app first loads.
  useEffect(() => {
    void fetchDevices();
  }, [fetchDevices]);

  // Stores the most recent Read operation.
  const [lastReadResult, setLastReadResult] =
    useState<ReadResponse | null>(null);

  // Stores Create inputs and results.
  const [createInputs, setCreateInputs] =
    useState<CreateInputs>(emptyCreateInputs);

  const [createResult, setCreateResult] =
    useState<CreateResponse | null>(null);

  // Stores Update inputs and results.
  const [updateInputs, setUpdateInputs] =
    useState<UpdateInputs>(emptyUpdateInputs);

  const [updateResult, setUpdateResult] =
    useState<UpdateResponse | null>(null);

  // Stores Delete inputs and results.
  const [deleteInputs, setDeleteInputs] =
    useState<DeleteInputs>(emptyDeleteInputs);

  const [deleteResult, setDeleteResult] =
    useState<DeleteResponse | null>(null);

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((current) => !current);
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />

        <main className="md:pl-64">
          <Header
            activePage={activePage}
            darkMode={darkMode}
            onToggleTheme={toggleTheme}
          />

          <div className="p-5 sm:p-8">
            {activePage === "Overview" ? (
              <Dashboard
                onNavigate={setActivePage}
                devices={devices}
                devicesLoading={devicesLoading}
                devicesError={devicesError}
                onRefreshDevices={fetchDevices}
              />
            ) : activePage === "Devices" ? (
              <Devices
                devices={devices}
                devicesLoading={devicesLoading}
                devicesError={devicesError}
                onRefreshDevices={fetchDevices}
              />
            ) : activePage === "Read" ? (
              <Read
                devices={devices}
                result={lastReadResult}
                onResultChange={setLastReadResult}
              />
            ) : activePage === "Create" ? (
              <Create
                devices={devices}
                savedInputs={createInputs}
                onInputsChange={setCreateInputs}
                savedResult={createResult}
                onResultChange={setCreateResult}
              />
            ) : activePage === "Update" ? (
              <Update
                devices={devices}
                savedInputs={updateInputs}
                onInputsChange={setUpdateInputs}
                savedResult={updateResult}
                onResultChange={setUpdateResult}
              />
            ) : activePage === "Delete" ? (
              <Delete
                devices={devices}
                savedInputs={deleteInputs}
                onInputsChange={setDeleteInputs}
                savedResult={deleteResult}
                onResultChange={setDeleteResult}
              />
            ) : activePage === "SshTerminal" ? (
              <SshTerminal devices={devices} />
            ) : (
              <div className="mx-auto max-w-7xl rounded-xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-xl font-bold">{activePage}</h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  This page hasn't been implemented yet.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
