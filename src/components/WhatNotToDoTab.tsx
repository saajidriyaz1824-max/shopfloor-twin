import React, { useState } from "react";
import { ShieldAlert, AlertTriangle, CheckCircle2, XCircle, Eye } from "lucide-react";

interface WarningItem {
  id: string;
  machineId: string;
  partCode: string;
  title: string;
  doNotDo: string;
  doInstead: string;
  riskLevel: "Critical" | "High";
  consequence: string;
}

const WARNINGS: WarningItem[] = [
  {
    id: "cnc-breaker",
    machineId: "cnc-01",
    partCode: "CB-2",
    title: "Main Electrical Breaker",
    doNotDo: "Open the rear cabinet without a LOTO padlock & zero-voltage check.",
    doInstead: "Switch main disconnect OFF, apply padlock & danger tag, verify 0V.",
    riskLevel: "Critical",
    consequence: "415V three-phase arc-flash or severe electric shock hazard.",
  },
  {
    id: "cnc-spindle",
    machineId: "cnc-01",
    partCode: "ER-32",
    title: "SP-4000 Spindle Head",
    doNotDo: "Over-torque the ER-32 collet nut past 45 Nm or adjust while spinning.",
    doInstead: "Stop spindle to 0 RPM, engage E-Stop, and torque evenly to 45 Nm.",
    riskLevel: "High",
    consequence: "Cracks the collet taper, causing runout, humming, or tool ejection.",
  },
  {
    id: "press-manifold",
    machineId: "press-01",
    partCode: "HYD-OR-14",
    title: "Main Manifold O-Ring",
    doNotDo: "Loosen manifold fittings while hydraulic line pressure is above 0 bar.",
    doInstead: "Power OFF hydraulic pump, bleed pressure to 0 bar, and block the ram.",
    riskLevel: "Critical",
    consequence: "High-pressure oil injection injury and sudden hydraulic ram drop.",
  },
  {
    id: "press-gauge",
    machineId: "press-01",
    partCode: "TMP-01",
    title: "Oil Temp & Pressure Gauge",
    doNotDo: "Continue pressing cycles when oil temperature exceeds 65°C.",
    doInstead: "Pause cycling, let oil cool below 55°C, and clear radiator vents.",
    riskLevel: "High",
    consequence: "Degrades manifold O-rings quickly and accelerates hydraulic leaks.",
  },
];

interface WhatNotToDoTabProps {
  machineId: string;
}

export const WhatNotToDoTab: React.FC<WhatNotToDoTabProps> = ({
  machineId,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const machineItems = WARNINGS.filter((w) => w.machineId === machineId);
const items =
  machineItems.length > 0
    ? machineItems
    : [
        {
          id: `${machineId}-loto`,
          machineId,
          partCode: "GEN-LOTO",
          title: "Power Isolation & Lockout",
          doNotDo:
            "Open guards, panels, or housings before powering OFF and applying a LOTO padlock.",
          doInstead:
            "Shut down the unit, isolate main energy sources, apply padlock & tag, and verify zero energy.",
          riskLevel: "Critical" as const,
          consequence:
            "Unexpected startup or stored electrical/pneumatic energy can cause severe injury.",
        },
        {
          id: `${machineId}-pressure`,
          machineId,
          partCode: "GEN-PRS",
          title: "Pressure & Thermal Hazards",
          doNotDo:
            "Loosen valves, hoses, or fittings while the system is pressurized or above operating temp.",
          doInstead:
            "Bleed trapped pressure to 0 bar, allow components to cool, and wear required PPE.",
          riskLevel: "High" as const,
          consequence:
            "Sudden pressure release or hot surfaces can cause burns or flying-debris injury.",
        },
      ];

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-red-700">
            <ShieldAlert className="h-3 w-3" /> What Not To Do
          </span>
          <h3 className="text-lg font-bold text-[#14181E]">
            Critical Safety Warnings &amp; Do vs. Don&apos;t Guide
          </h3>
          <p className="text-xs text-slate-600">
            Tap any hazard card to compare the unsafe action against the verified LOTO procedure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-red-200 bg-white/95 p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-red-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        {item.partCode}
                      </span>
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700">
                        {item.riskLevel}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-extrabold text-[#14181E]">
                      {item.title}
                    </h4>
                  </div>
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                </div>

                {/* DON'T Box */}
                <div className="rounded-lg bg-red-50 border border-red-100 p-2.5 flex items-start gap-2">
                  <XCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-red-700">
                      Do Not Do
                    </p>
                    <p className="text-xs font-semibold text-red-900">
                      {item.doNotDo}
                    </p>
                  </div>
                </div>

                {/* Expandable DO & Consequence Comparison */}
                {isOpen && (
                  <div className="space-y-2">
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase text-emerald-700">
                          Safe Procedure (Do Instead)
                        </p>
                        <p className="text-xs font-semibold text-emerald-900">
                          {item.doInstead}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600 px-1">
                      <span className="font-bold text-[#14181E]">Why it matters:</span>{" "}
                      {item.consequence}
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#14181E] hover:bg-slate-100 cursor-pointer transition"
                >
                  <Eye className="h-3.5 w-3.5 text-[#FF6B00]" />
                  {isOpen ? "Hide Safe Procedure" : "View Safe Procedure"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};