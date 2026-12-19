import React, { useState, useEffect } from "react";
import {
  QrCode,
  Box,
  Sparkles,
  Search,
  ShieldAlert,
  History,
  PenSquare,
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

type TabId =
  | "troubleshoot"
  | "interview"
  | "3d sop"
  | "warnings"
  | "handover"
  | "timeline";

const MACHINES = [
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
  const [selectedMachineId, setSelectedMachineId] = useState("cnc-01");
  const [activeTab, setActiveTab] = useState<TabId>("troubleshoot");
  const [showScanner, setShowScanner] = useState(false);

  const STORAGE_KEY = "shopfloor_twin_handovers_v1";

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

  const machine =
    MACHINES.find((m) => m.id === selectedMachineId) || MACHINES[0];

  const handleScanSuccess = (scannedId: string) => {
    const found = MACHINES.find(
      (m) => m.id.toLowerCase() === scannedId.toLowerCase()
    );
    if (found) {
      setSelectedMachineId(found.id);
    }
    setShowScanner(false);
  };

  const handleAddHandover = (entry: HandoverEntry) => {
    setHandovers((prev) => [entry, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#1A1E24]/95 backdrop-blur-md text-white border-b-2 border-[#FF6B00] px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              ShopFloor Twin
            </h1>
            <p className="text-xs text-slate-500">
              3D SOPs, AI Troubleshooting & Operator Knowledge Transfer
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedMachineId}
              onChange={(e) => setSelectedMachineId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              {MACHINES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowScanner(true)}
              className="rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e55f00] shadow-md shadow-[#FF6B00]/25 cursor-pointer"
            >
              <QrCode className="h-4 w-4" />
              Scan QR
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-5">
        {/* Selected Machine Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{machine.name}</h2>
            <p className="text-xs text-slate-500">
              ID: {machine.id} • {machine.location}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              machine.status === "Operational"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {machine.status}
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#FF6B00] text-white hover:bg-[#e55f00] shadow-md shadow-[#FF6B00]/25 shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Tab View */}
        <div>
          {activeTab === "troubleshoot" && (
            <TroubleshootingChat
              machineId={machine.id}
              handoverLogs={handovers.filter((h) => h.machineId === machine.id)}
            />
          )}
          {activeTab === "interview" && (
            <KnowledgeDiscoveryChat machineId={machine.id} />
          )}

          {activeTab === "3d sop" && (
            <div className="space-y-4">
              <Machine3DViewer modelUrl={machine.modelUrl} title={machine.name} />
              <InteractiveHotspots machineId={machine.id} />
            </div>
          )}

          {activeTab === "warnings" && (
            <div className="space-y-4">
              <WhatNotToDoTab machineId={machine.id} />
              <VerificationAndPartsCard />
            </div>
          )}

          {activeTab === "handover" && (
            <HandoverForm
              machineId={machine.id}
              onAddEntry={handleAddHandover}
            />
          )}

          {activeTab === "timeline" && (
            <ExperienceTimeline
              entries={handovers.filter((h) => h.machineId === machine.id)}
            />
          )}
        </div>
      </main>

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