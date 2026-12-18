import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, MapPin, Wrench } from "lucide-react";

export interface Hotspot {
  id: string;
  label: string;
  partCode: string;
  position: { top: string; left: string };
  severity: "critical" | "warning" | "info";
  warning: string;
  fixStep: string;
}

const HOTSPOTS_BY_MACHINE: Record<string, Hotspot[]> = {
  "cnc-01": [
    {
      id: "spindle",
      label: "Main Spindle Head",
      partCode: "SP-4000",
      position: { top: "30%", left: "48%" },
      severity: "critical",
      warning:
        "Never start the spindle before verifying coolant level (triggers Error E-204).",
      fixStep:
        "Listen for faint ticking at 4000 RPM; inspect drawbar tension and warm up for 3 mins.",
    },
    {
      id: "collet",
      label: "ER-32 Collet Nut",
      partCode: "CL-ER32",
      position: { top: "52%", left: "48%" },
      severity: "warning",
      warning:
        "Do not over-torque past 45 Nm—slightly reduce torque on humid or rainy days.",
      fixStep:
        "Wipe the taper clean with a lint-free cloth before clamping every new tool.",
    },
    {
      id: "coolant",
      label: "Coolant Sight-Glass",
      partCode: "CP-204",
      position: { top: "70%", left: "72%" },
      severity: "info",
      warning:
        "Low level triggers pump overheating or low-pressure alarm during deep cuts.",
      fixStep:
        "Top up water-soluble oil to the green line and bleed air from valve #CP-204.",
    },
  ],
  "press-01": [
    {
      id: "manifold",
      label: "Hydraulic Manifold",
      partCode: "HY-108",
      position: { top: "35%", left: "65%" },
      severity: "critical",
      warning:
        "Watch for soft hissing or pressure dropping below 180 bar during the cycle.",
      fixStep:
        "Depressurize completely before replacing manifold O-rings (#HY-108).",
    },
    {
      id: "interlock",
      label: "Two-Hand Safety Interlock",
      partCode: "SF-200",
      position: { top: "62%", left: "32%" },
      severity: "critical",
      warning:
        "Never bypass the two-hand safety interlock under any circumstances.",
      fixStep:
        "Test both palm buttons simultaneously at the start of every shift.",
    },
    {
      id: "ram",
      label: "Main Hydraulic Ram",
      partCode: "RM-500",
      position: { top: "48%", left: "50%" },
      severity: "warning",
      warning:
        "Ram may hesitate when hydraulic oil is cold on morning startups.",
      fixStep:
        "Run 3 dry warm-up cycles at low pressure before loading dies.",
    },
  ],
};

export const InteractiveHotspots: React.FC<{ machineId?: string }> = ({
  machineId = "cnc-01",
}) => {
  const hotspots =
    HOTSPOTS_BY_MACHINE[machineId] || HOTSPOTS_BY_MACHINE["cnc-01"];
  const [active, setActive] = useState<Hotspot>(hotspots[0]);

  // Reset selected pin when switching between CNC and Hydraulic Press
  useEffect(() => {
    setActive(hotspots[0]);
  }, [machineId]);

  const severityStyles = {
    critical: "bg-red-500 ring-red-200 text-white",
    warning: "bg-amber-500 ring-amber-200 text-white",
    info: "bg-blue-500 ring-blue-200 text-white",
  };

  return (
    <div className="grid gap-4 md:grid-cols-5">
      {/* Interactive Blueprint / Pin Overlay */}
      <div className="relative md:col-span-3 h-72 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden p-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Interactive Machine Map • Tap a Pin ({machineId.toUpperCase()})
        </div>

        {/* Simple geometric machine silhouette */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-44 w-56 rounded-xl border border-slate-600/70 bg-slate-800/60 shadow-inner" />
        </div>

        {hotspots.map((spot) => {
          const isSelected = active.id === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActive(spot)}
              style={{ top: spot.position.top, left: spot.position.left }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-lg ring-4 transition cursor-pointer ${
                severityStyles[spot.severity]
              } ${
                isSelected ? "scale-110 z-20" : "opacity-85 hover:opacity-100 z-10"
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{spot.partCode}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Hotspot Details Card */}
      <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
              <Wrench className="h-3 w-3" /> {active.partCode}
            </span>
            <span
              className={`text-[11px] font-bold uppercase ${
                active.severity === "critical"
                  ? "text-red-600"
                  : active.severity === "warning"
                  ? "text-amber-600"
                  : "text-blue-600"
              }`}
            >
              {active.severity}
            </span>
          </div>

          <h4 className="text-base font-bold text-slate-900">{active.label}</h4>

          <div className="rounded-xl border border-red-100 bg-red-50/70 p-2.5 text-xs text-red-900 flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <span>{active.warning}</span>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-2.5 text-xs text-emerald-900 flex gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>{active.fixStep}</span>
          </div>
        </div>
      </div>
    </div>
  );
};