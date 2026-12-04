
import { useEffect, useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Read from "./pages/Read";
import Create from "./pages/Create";
import Update from "./pages/Update";
import Delete from "./pages/Delete";

import type { ReadResponse } from "./pages/Read";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  // Stores the most recent successful Read operation.
  const [lastReadResult, setLastReadResult] =
    useState<ReadResponse | null>(null);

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
              <Dashboard onNavigate={setActivePage} />
            ) : activePage === "Devices" ? (
              <Devices />
            ) : activePage === "Read" ? (
              <Read
                result={lastReadResult}
                onResultChange={setLastReadResult}
              />
            ) : activePage === "Create" ? (
              <Create />
            ) : activePage === "Update" ? (
              <Update />
            ) : activePage === "Delete" ? (
              <Delete />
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
