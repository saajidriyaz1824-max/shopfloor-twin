import React, { useState } from "react";
import { ShieldAlert, AlertTriangle, Plus } from "lucide-react";

interface WarningItem {
  id: string;
  title: string;
  consequence: string;
  severity: "Critical" | "High" | "Medium";
  reportedBy: string;
}

const INITIAL_WARNINGS: Record<string, WarningItem[]> = {
  "cnc-01": [
    {
      id: "w1",
      title: "Never start the spindle before verifying coolant level",
      consequence: "Overheats the seal within 3 minutes and triggers Error E-204.",
      severity: "Critical",
      reportedBy: "Ramesh K. (Senior Operator)",
    },
    {
      id: "w2",
      title: "Do not over-torque the collet nut past 45 Nm",
      consequence: "Causes spindle runout and ruins surface finish on aluminum parts.",
      severity: "High",
      reportedBy: "Prakash M. (Maintenance Lead)",
    },
  ],
  "press-01": [
    {
      id: "w3",
      title: "Never bypass the two-hand safety interlock",
      consequence: "Severe pinch/crush hazard during ram descent.",
      severity: "Critical",
      reportedBy: "Suresh B. (Day Shift Lead)",
    },
  ],
};

export const WhatNotToDoTab: React.FC<{ machineId: string }> = ({ machineId }) => {
  const [warnings, setWarnings] = useState<WarningItem[]>(
    INITIAL_WARNINGS[machineId] || INITIAL_WARNINGS["cnc-01"]
  );
  const [newTitle, setNewTitle] = useState("");
  const [newConsequence, setNewConsequence] = useState("");

  const handleAdd = () => {
    if (!newTitle.trim() || !newConsequence.trim()) return;
    setWarnings((prev) => [
      {
        id: Date.now().toString(),
        title: newTitle.trim(),
        consequence: newConsequence.trim(),
        severity: "High",
        reportedBy: "You (Current Shift)",
      },
      ...prev,
    ]);
    setNewTitle("");
    setNewConsequence("");
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 text-red-600" />
        <h3 className="text-lg font-bold text-slate-900">
          What-Not-To-Do Knowledge Bank
        </h3>
      </div>

      <div className="space-y-3">
        {warnings.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-red-200 bg-red-50/60 p-4 space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-sm text-red-900 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                {item.title}
              </p>
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                {item.severity}
              </span>
            </div>
            <p className="text-xs text-red-800">{item.consequence}</p>
            <p className="text-[11px] text-slate-500">Logged by {item.reportedBy}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
        <p className="text-xs font-semibold text-slate-700">Add a New Warning</p>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What should operators avoid?"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-red-500 focus:outline-none"
        />
        <input
          type="text"
          value={newConsequence}
          onChange={(e) => setNewConsequence(e.target.value)}
          placeholder="What goes wrong if they do it?"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-red-500 focus:outline-none"
        />
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add Warning
        </button>
      </div>
    </div>
  );
};