import React, { useState, useEffect } from "react";
import {
  QrCode,
  Box,
  Sparkles,
  Search,
  ShieldAlert,
  History,
  PenSquare,
  Cpu,
  Activity,
  Database,
  CheckCircle2,
  Wrench,
  Video,
  LayoutDashboard,
  Clock,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";
import { QrScannerModal } from "./components/QrScannerModal";
import { Machine3DViewer } from "./components/Machine3DViewer";
import { KnowledgeDiscoveryChat } from "./components/KnowledgeDiscoveryChat";
import { TroubleshootingChat } from "./components/TroubleshootingChat";
import { WhatNotToDoTab } from "./components/WhatNotToDoTab";
import { VerificationAndPartsCard } from "./components/VerificationAndPartsCard";
import { HandoverForm, type HandoverEntry } from "./components/HandoverForm";
import { ExperienceTimeline } from "./components/ExperienceTimeline";
import { InteractiveHotspots } from "./components/InteractiveHotspots";
import { QRCodeCard } from "./components/QRCodeCard";
import { VideoLibraryView } from "./components/VideoLibraryView";
import { TroubleshootingDBView } from "./components/TroubleshootingDBView";
import {
  MachineSearch,
  type SearchableMachine,
} from "./components/MachineSearch";

type TabId =
  | "dashboard"
  | "troubleshoot"
  | "interview"
  | "3d sop"
  | "warnings"
  | "videos"
  | "database"
  | "handover"
  | "timeline";

const SEED_MACHINES: SearchableMachine[] = [
  {
    id: "cnc-01",
    name: "CNC Milling Machine",
    code: "CNC-01",
    location: "Bay A • Line 2",
    status: "Operational",
    modelUrl: "/models/cnc-lathe.glb",
  },
  {
    id: "press-01",
    name: "Hydraulic Press",
    code: "PRESS-01",
    location: "Bay B • Line 1",
    status: "Needs Check",
    modelUrl: "/models/hydraulic-press.glb",
  },
];

const NAV_ITEMS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    id: "3d sop",
    label: "3D SOP View",
    icon: <Box className="h-4 w-4" />,
  },
  {
    id: "troubleshoot",
    label: "AI Troubleshoot",
    icon: <Search className="h-4 w-4" />,
  },
  {
    id: "interview",
    label: "AI Discovery",
    icon: <Sparkles className="h-4 w-4" />,
  },
  {
    id: "database",
    label: "Fault DB",
    icon: <Database className="h-4 w-4" />,
  },
  {
    id: "videos",
    label: "Video Library",
    icon: <Video className="h-4 w-4" />,
  },
  {
    id: "warnings",
    label: "Safety & Parts",
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    id: "handover",
    label: "Handover Log",
    icon: <PenSquare className="h-4 w-4" />,
  },
  {
    id: "timeline",
    label: "Timeline",
    icon: <History className="h-4 w-4" />,
  },
];

export default function App() {
  const MACHINES_STORAGE_KEY = "shopfloor_twin_machines_v1";
  const STORAGE_KEY = "shopfloor_twin_handovers_v1";

  const [machines, setMachines] = useState<SearchableMachine[]>(() => {
    try {
      const saved = localStorage.getItem(MACHINES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : SEED_MACHINES;
    } catch {
      return SEED_MACHINES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(MACHINES_STORAGE_KEY, JSON.stringify(machines));
    } catch {
      // ignore storage quota errors
    }
  }, [machines]);

  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [showScanner, setShowScanner] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    null
  );

  const SEED_HANDOVERS: HandoverEntry[] = [
    {
      id: "seed-1",
      machineId: "cnc-01",
      operator: "Ramesh K.",
      shift: "Day Shift",
      summary:
        "Spindle started humming slightly above 4000 RPM. Cleaned ER-32 collet nut and re-torqued to 45 Nm—noise gone.",
      timestamp: "Dec 18, 2026 • 4:15 PM",
    },
    {
      id: "seed-2",
      machineId: "press-01",
      operator: "Suresh B.",
      shift: "Evening Shift",
      summary:
        "Checked hydraulic oil temp gauge at 52°C. No leaks around main manifold O-ring.",
      timestamp: "Dec 18, 2026 • 8:30 PM",
    },
  ];

  const [handovers, setHandovers] = useState<HandoverEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : SEED_HANDOVERS;
    } catch {
      return SEED_HANDOVERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(handovers));
    } catch {
      // ignore storage quota errors
    }
  }, [handovers]);

  // Read ?machine=...&pin=... from the URL on page load (QR Deep-Linking)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const machineParam = params.get("machine");
    const pinParam = params.get("pin");

    if (machineParam) {
      const found = machines.find(
        (m) => m.id.toLowerCase() === machineParam.toLowerCase()
      );
      if (found) {
        setSelectedMachineId(found.id);
        setActiveTab("3d sop");
      }
    }
    if (pinParam) {
      setSelectedHotspotId(pinParam);
      setActiveTab("3d sop");
    }
  }, [machines]);

  const machine = selectedMachineId
    ? machines.find((m) => m.id === selectedMachineId) || null
    : null;
  const machineHandovers = machine
    ? handovers.filter((h) => h.machineId === machine.id)
    : [];

  const operationalCount = machines.filter(
    (m) => m.status === "Operational"
  ).length;
  const needsCheckCount = machines.length - operationalCount;
  const lotoResolvedCount = handovers.filter((h) =>
    h.operator.toLowerCase().includes("loto")
  ).length;

  const activeNavLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard";

  const handleScanSuccess = (scannedId: string) => {
    const found = machines.find(
      (m) => m.id.toLowerCase() === scannedId.toLowerCase()
    );
    if (found) {
      setSelectedMachineId(found.id);
      setSelectedHotspotId(null);
      setActiveTab("3d sop");
    }
    setShowScanner(false);
  };

  const handleLocateIn3D = (machineId: string, pinId: string) => {
    setSelectedMachineId(machineId);
    setSelectedHotspotId(pinId);
    setActiveTab("3d sop");
  };

  const handleAddHandover = (entry: HandoverEntry) => {
    setHandovers((prev) => [entry, ...prev]);
  };

  const handleDeleteHandover = (id: string) => {
    setHandovers((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleSelectSearchedMachine = (selected: SearchableMachine) => {
    setSelectedMachineId(selected.id);
    setSelectedHotspotId(null);
    setActiveTab("3d sop");
  };

  const handleCreateSearchedMachine = (newMachine: SearchableMachine) => {
    setMachines((prev) => [...prev, newMachine]);
    setSelectedMachineId(newMachine.id);
    setSelectedHotspotId(null);
    setActiveTab("3d sop");
  };

  const needsMachinePrompt =
    !machine && activeTab !== "dashboard" && activeTab !== "database";

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-[#14181E] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Industrial Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#14181E] text-white flex flex-col border-r border-white/10 transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/30">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-white">
                ShopFloor Twin
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
                Live Console
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-300 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? "bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Active Shift Card */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="rounded-xl bg-white/5 px-3.5 py-2.5 border border-white/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Active Shift
            </p>
            <p className="text-xs font-extrabold text-white">Day Shift</p>
            <p className="text-[10px] text-[#FF6B00] font-semibold mt-0.5">
              Team BraveBricks
            </p>
          </div>
        </div>
      </aside>

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#14181E] hover:bg-slate-100"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-[#14181E] leading-tight">
                {activeNavLabel}
              </h2>
              {machine && (
                <p className="text-[11px] font-semibold text-slate-500">
                  Selected: {machine.name} ({machine.code})
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <MachineSearch
              machines={machines}
              onSelectMachine={handleSelectSearchedMachine}
              onCreateMachine={handleCreateSearchedMachine}
            />

            <button
              onClick={() => setShowScanner(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white hover:bg-[#e55f00] shadow-sm transition cursor-pointer shrink-0"
            >
              <QrCode className="h-4 w-4" />
              Scan QR
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-5">
          {/* DASHBOARD HOME */}
          {activeTab === "dashboard" && (
            <div className="space-y-5">
              {/* Hero Banner */}
              <section className="rounded-2xl bg-[#14181E] text-white p-6 flex flex-wrap items-center justify-between gap-4 border-b-4 border-[#FF6B00] shadow-md">
                <div className="space-y-1.5 max-w-xl">
                  <h3 className="text-2xl font-extrabold tracking-tight">
                    Plant Intelligence Overview
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Monitor equipment readiness, launch interactive 3D SOPs, and
                    run voice-enabled Gemini troubleshooting before escalating
                    maintenance.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!machine) setSelectedMachineId(machines[0].id);
                      setActiveTab("troubleshoot");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#e55f00] cursor-pointer transition"
                  >
                    <Search className="h-4 w-4" />
                    AI Troubleshoot
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!machine) setSelectedMachineId(machines[0].id);
                      setActiveTab("3d sop");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 cursor-pointer transition"
                  >
                    <Box className="h-4 w-4" />
                    3D SOP View
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("database")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 cursor-pointer transition"
                  >
                    <Database className="h-4 w-4" />
                    Fault DB
                  </button>
                </div>
              </section>

              {/* 4 KPI Cards */}
              <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    Registered Machines
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#14181E]">
                    {machines.length}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Active digital twins
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    Operational
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                    {operationalCount}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Ready for production
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    Needs Check
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#FF6B00]">
                    {needsCheckCount}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Inspect before run
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-slate-500">
                    LOTO Resolved
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#14181E]">
                    {lotoResolvedCount}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {handovers.length} total logged fixes
                  </p>
                </div>
              </section>

              {/* Lower Two-Column Grid */}
              <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Registered Machines */}
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-[#14181E]">
                      Select a Machine
                    </h4>
                    <span className="text-xs font-semibold text-slate-400">
                      Click to open 3D SOP
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {machines.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSelectedMachineId(m.id);
                          setSelectedHotspotId(null);
                          setActiveTab("3d sop");
                        }}
                        className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-left hover:border-[#FF6B00] hover:bg-orange-50/40 cursor-pointer transition"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-[#14181E] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                              {m.code}
                            </span>
                            <span className="text-sm font-extrabold text-[#14181E]">
                              {m.name}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {m.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              m.status === "Operational"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {m.status}
                          </span>
                          <ArrowRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Handover Logs */}
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-[#14181E]">
                      Recent Handover &amp; Safety Logs
                    </h4>
                    <button
                      type="button"
                      onClick={() => setActiveTab("database")}
                      className="text-xs font-bold text-[#FF6B00] hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {handovers.slice(0, 4).map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-[#14181E]">
                            {entry.operator}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Clock className="h-3 w-3" />
                            {entry.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {entry.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* PROMPT IF TAB NEEDS A MACHINE */}
          {needsMachinePrompt && (
            <section className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-4 shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B00]/12 text-[#FF6B00]">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-extrabold text-[#14181E]">
                No Machine Selected
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Search for a machine in the top bar (e.g., <strong>cnc</strong>
                , <strong>hp</strong>, or any new machine), scan a QR sticker,
                or pick one below.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {machines.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedMachineId(m.id);
                      setSelectedHotspotId(null);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#14181E] hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer transition"
                  >
                    {m.name} ({m.code})
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* PLANT-WIDE FAULT DB (Works with or without machine selected) */}
          {activeTab === "database" && (
            <TroubleshootingDBView
              entries={handovers}
              machines={machines}
              onOpenMachine={(mId) => {
                setSelectedMachineId(mId);
                setSelectedHotspotId(null);
                setActiveTab("3d sop");
              }}
            />
          )}

          {/* MACHINE-SPECIFIC VIEWS */}
          {machine && activeTab !== "dashboard" && activeTab !== "database" && (
            <div className="space-y-4">
              {/* Compact Machine Banner */}
              <section className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                <div className="h-1.5 w-full hazard-stripe" />
                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#14181E] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
                        {machine.code}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {machine.location}
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-[#14181E]">
                      {machine.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                      <Wrench className="h-3.5 w-3.5 text-[#FF6B00]" />
                      {machineHandovers.length} Logs
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase ${
                        machine.status === "Operational"
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-amber-300 bg-amber-50 text-amber-800"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {machine.status}
                    </span>
                  </div>
                </div>
              </section>

              {activeTab === "troubleshoot" && (
                <TroubleshootingChat
                  machineId={machine.id}
                  machineName={machine.name}
                  entries={machineHandovers}
                  onLocateIn3D={handleLocateIn3D}
                />
              )}

              {activeTab === "interview" && (
                <KnowledgeDiscoveryChat machineId={machine.id} />
              )}

              {activeTab === "3d sop" && (
                <div className="space-y-4">
                  {machine.description && (
                    <div className="rounded-2xl bg-white border border-slate-200 p-4 border-l-4 border-l-[#FF6B00] shadow-sm">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B00]">
                        Machine Overview
                      </p>
                      <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                        {machine.description}
                      </p>
                    </div>
                  )}

                  <Machine3DViewer
                    modelUrl={machine.modelUrl}
                    title={machine.name}
                    machineId={machine.id}
                    generatedParts={machine.generatedParts}
                    selectedHotspotId={selectedHotspotId}
                    onSelectHotspot={setSelectedHotspotId}
                    onFaultCleared={(mId, partName, partCode) => {
                      const now = new Date();
                      handleAddHandover({
                        id: Date.now().toString(),
                        machineId: mId,
                        operator: "Verified LOTO Sign-Off",
                        shift: "Day Shift",
                        summary: `Safety checklist completed and fault cleared on ${partName} (${partCode}).`,
                        timestamp: `${now.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })} • ${now.toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}`,
                      });
                    }}
                  />
                  <InteractiveHotspots
                    machineId={machine.id}
                    selectedHotspotId={selectedHotspotId}
                    onSelectHotspot={setSelectedHotspotId}
                  />
                  <QRCodeCard
                    machineId={machine.id}
                    machineName={machine.name}
                    machineCode={machine.code}
                    location={machine.location}
                  />
                </div>
              )}

              {activeTab === "warnings" && (
                <div className="space-y-4">
                  <WhatNotToDoTab machineId={machine.id} />
                  <VerificationAndPartsCard />
                </div>
              )}

              {activeTab === "videos" && (
                <VideoLibraryView
                  machineId={machine.id}
                  machineName={machine.name}
                />
              )}

              {activeTab === "handover" && (
                <HandoverForm
                  machineId={machine.id}
                  onAddEntry={handleAddHandover}
                />
              )}

              {activeTab === "timeline" && (
                <ExperienceTimeline
                  entries={machineHandovers}
                  onDeleteEntry={handleDeleteHandover}
                />
              )}
            </div>
          )}
        </main>

        {/* Subtle Footer */}
        <footer className="border-t border-slate-200 bg-white py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          ShopFloor Twin • Industrial Safety Console • Team BraveBricks
        </footer>
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QrScannerModal
          onScanSuccess={handleScanSuccess}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}