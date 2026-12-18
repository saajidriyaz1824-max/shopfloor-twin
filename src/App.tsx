import React, { useState } from "react";
import { QrCode, Box, Sparkles, Search, ShieldAlert, ClipboardCheck, History, PenSquare } from "lucide-react";
import { QrScannerModal } from "./components/QrScannerModal";
import { Machine3DViewer } from "./components/Machine3DViewer";
import { KnowledgeDiscoveryChat } from "./components/KnowledgeDiscoveryChat";
import { TroubleshootingChat } from "./components/TroubleshootingChat";
import { HandoverForm, type HandoverEntry } from "./components/HandoverForm";
import { ExperienceTimeline } from "./components/ExperienceTimeline";

type TabId = "troubleshoot" | "interview" | "3d-sop" | "warnings" | "handover" | "timeline";

const MACHINES = [
  {
    id: "cnc-01",
    name: "CNC Milling Machine — Haas VF-2",
    location: "Bay 2, Shop Floor A",
    modelUrl: "/models/cnc-lathe.glb", // Manikanta will drop the .glb file here later
  },
  {
    id: "press-01",
    name: "Hydraulic Press — 100T",
    location: "Bay 4, Shop Floor B",
    modelUrl: "/models/hydraulic-press.glb",
  },
];

export default function App() {
  const [selectedMachineId, setSelectedMachineId] = useState("cnc-01");
  const [activeTab, setActiveTab] = useState<TabId>("troubleshoot");
  const [showQrScanner, setShowQrScanner] = useState(false);

  const machine = MACHINES.find((m) => m.id === selectedMachineId) || MACHINES[0];

  const handleQrScan = (decodedId: string) => {
    const matched = MACHINES.find((m) => m.id === decodedId);
    if (matched) {
      setSelectedMachineId(matched.id);
    }
    setShowQrScanner(false);
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "troubleshoot", label: "AI Troubleshoot", icon: <Search className="h-4 w-4" /> },
    { id: "interview", label: "AI Discovery", icon: <Sparkles className="h-4 w-4" /> },
    { id: "3d-sop", label: "3D SOP View", icon: <Box className="h-4 w-4" /> },
    { id: "warnings", label: "Safety & Parts", icon: <ShieldAlert className="h-4 w-4" /> },
    { id: "handover", label: "Handover Log", icon: <PenSquare className="h-4 w-4" /> },
    { id: "timeline", label: "Timeline", icon: <History className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              ShopFloor <span className="text-blue-600">Twin</span>
            </h1>
            <p className="text-xs text-slate-500">
              Capture → Preserve → Verify → Transfer
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Machine Switcher */}
            <select
              value={selectedMachineId}
              onChange={(e) => setSelectedMachineId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              {MACHINES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            {/* #1 QR Scanner Trigger */}
            <button
              onClick={() => setShowQrScanner(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <QrCode className="h-4 w-4" />
              Scan QR
            </button>
          </div>
        </div>

        {/* Feature Tabs */}
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-6 space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Active Machine • {machine.id.toUpperCase()}
            </p>
            <h2 className="text-base font-bold text-slate-900">{machine.name}</h2>
          </div>
          <span className="text-xs text-slate-500">{machine.location}</span>
        </div>

        {/* #7 AI Troubleshooting Assistant */}
        {activeTab === "troubleshoot" && <TroubleshootingChat />}

        {/* #3 AI Hidden Knowledge Discovery */}
        {activeTab === "interview" && (
          <KnowledgeDiscoveryChat machineName={machine.name} />
        )}

        {/* #2 Interactive 3D Machine SOPs */}
        {activeTab === "3d-sop" && (
          <div className="space-y-4">
            <Machine3DViewer modelUrl={machine.modelUrl} title={machine.name} />
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <strong>Note:</strong> Once Manikanta drops{" "}
              <code>cnc-lathe.glb</code> and <code>hydraulic-press.glb</code> into{" "}
              <code>public/models/</code>, the interactive 3D models will render here automatically.
            </div>
          </div>
        )}

        {/* #6 & #8 Rohith's Slot */}
        {activeTab === "warnings" && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            <ClipboardCheck className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            <p className="font-semibold text-slate-700">
              Rohith's Module Slot (#6 What-Not-To-Do & #8 Verification/Parts)
            </p>
            <p className="mt-1 text-xs">
              Drop <code>WhatNotToDoTab.tsx</code> and{" "}
              <code>VerificationAndPartsCard.tsx</code> here once he sends them!
            </p>
          </div>
        )}

        {/* #4 Gangadhar's Handover Form Slot */}
        {activeTab === "handover" && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            <PenSquare className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            <p className="font-semibold text-slate-700">
              Gangadhar's Module Slot (#4 Operator Handover Log Form)
            </p>
          </div>
        )}

        {/* #5 Gangadhar's Experience Timeline Slot */}
        {activeTab === "timeline" && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            <History className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            <p className="font-semibold text-slate-700">
              Gangadhar's Module Slot (#5 Machine Experience Timeline)
            </p>
          </div>
        )}
      </main>

      {/* #1 QR Scanner Modal */}
      {showQrScanner && (
        <QrScannerModal
          onScanSuccess={handleQrScan}
          onClose={() => setShowQrScanner(false)}
        />
      )}
    </div>
  );
}