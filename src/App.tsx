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

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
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
    id: "3d sop",
    label: "3D SOP View",
    icon: <Box className="h-4 w-4" />,
  },
  {
    id: "warnings",
    label: "Safety & Parts",
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    id: "videos",
    label: "Video Library",
    icon: <Video className="h-4 w-4" />,
  },
  {
    id: "database",
    label: "Fault DB",
    icon: <Database className="h-4 w-4" />,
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
  const [activeTab, setActiveTab] = useState<TabId>("troubleshoot");
  const [showScanner, setShowScanner] = useState(false);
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

  return (
    <div className="min-h-screen text-[#14181E] flex flex-col">
      {/* Top Anodized Steel Header */}
      <header className="sticky top-0 z-30 bg-[#14181E]/95 backdrop-blur-md text-white border-b-2 border-[#FF6B00] shadow-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/30">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  ShopFloor Twin
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-300">
                3D SOPs • AI Troubleshooting • Operator Handover Memory
              </p>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white hover:bg-[#e55f00] shadow-md shadow-[#FF6B00]/30 transition cursor-pointer shrink-0"
            >
              <QrCode className="h-4 w-4" />
              Scan QR
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 space-y-5">
        {!machine ? (
          <section className="glass-panel rounded-2xl overflow-hidden text-center p-10 space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B00]/12 text-[#FF6B00]">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-extrabold text-[#14181E]">
              No Machine Selected
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Search for a machine in the top bar (e.g., <strong>cnc</strong>,{" "}
              <strong>hp</strong>, or any new machine), scan a QR sticker, or
              pick one below to open its 3D SOP and AI console.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {machines.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMachineId(m.id);
                    setSelectedHotspotId(null);
                    setActiveTab("3d sop");
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#14181E] hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer transition"
                >
                  {m.name} ({m.code})
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* Machine Console Banner */}
            <section className="glass-panel rounded-2xl overflow-hidden">
              <div className="h-1.5 w-full hazard-stripe" />
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#14181E] px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-white">
                      {machine.code}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {machine.location}
                    </span>
                    {machine.isCustom && (
                      <span className="rounded-full bg-[#FF6B00]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                        Custom AI Twin
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#14181E]">
                    {machine.name}
                  </h2>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide ${
                    machine.status === "Operational"
                      ? "border-emerald-300 bg-emerald-50/90 text-emerald-800"
                      : "border-amber-300 bg-amber-50/90 text-amber-800"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {machine.status}
                </span>
              </div>
            </section>

            {/* Hardware Telemetry KPI Strip */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="kpi-card rounded-2xl p-3.5 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF6B00]/12 text-[#FF6B00]">
                  <Activity className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Unit Status
                  </p>
                  <p className="text-sm font-extrabold text-[#14181E]">
                    {machine.status === "Operational" ? "Online" : "Check"}
                  </p>
                </div>
              </div>

              <div className="kpi-card rounded-2xl p-3.5 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14181E]/10 text-[#14181E]">
                  <Wrench className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Logged Fixes
                  </p>
                  <p className="text-sm font-extrabold text-[#14181E]">
                    {machineHandovers.length}{" "}
                    {machineHandovers.length === 1 ? "Entry" : "Entries"}
                  </p>
                </div>
              </div>

              <div className="kpi-card rounded-2xl p-3.5 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600/12 text-emerald-700">
                  <Database className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    AI Memory
                  </p>
                  <p className="text-sm font-extrabold text-[#14181E]">
                    Synced
                  </p>
                </div>
              </div>

              <div className="kpi-card rounded-2xl p-3.5 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700">
                  <ShieldAlert className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Active Shift
                  </p>
                  <p className="text-sm font-extrabold text-[#14181E]">
                    Day Shift
                  </p>
                </div>
              </div>
            </section>

            {/* Tactile Dock Navigation Tabs */}
            <nav className="glass-panel rounded-2xl p-1.5 flex flex-wrap gap-1.5">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex flex-1 min-w-[130px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/30"
                        : "text-slate-700 hover:bg-[#14181E]/6 hover:text-[#14181E]"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Active Tab Content */}
            <div>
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
                    <div className="glass-panel rounded-2xl p-4 border-l-4 border-[#FF6B00]">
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
          </>
        )}
      </main>

      {/* Subtle Industrial Footer */}
      <footer className="mt-6 border-t border-[#14181E]/10 bg-white/40 backdrop-blur-sm py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        ShopFloor Twin • Industrial Safety Console • Team BraveBricks
      </footer>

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