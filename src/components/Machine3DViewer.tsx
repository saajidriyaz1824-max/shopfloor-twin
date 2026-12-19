import React, { useRef, useEffect, useState } from "react";
import {
  AlertTriangle,
  Wrench,
  X,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { MACHINE_HOTSPOTS, type MachineHotspot } from "../data/hotspots";

const ModelViewer = "model-viewer" as any;

interface Machine3DViewerProps {
  modelUrl: string;
  title: string;
  machineId?: string;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onFaultCleared?: (
    machineId: string,
    partName: string,
    partCode: string
  ) => void;
}

const LOTO_STEPS: Record<string, string[]> = {
  "cnc-breaker": [
    "Main disconnect switched to OFF",
    "Padlock & personal danger tag applied",
    "Zero voltage verified before opening cabinet",
  ],
  "cnc-spindle": [
    "Spindle fully stopped (0 RPM)",
    "E-Stop engaged & air line isolated",
    "ER-32 collet wrench ready (max 45 Nm)",
  ],
  "press-manifold": [
    "Hydraulic pump powered OFF",
    "Line pressure gauge reads 0 bar",
    "Ram mechanically blocked / supported",
  ],
  "press-gauge": [
    "Pressing cycle paused safely",
    "Oil temperature verified below 65°C",
    "Coolant fan / radiator intake unobstructed",
  ],
};

export const Machine3DViewer: React.FC<Machine3DViewerProps> = ({
  modelUrl,
  title,
  machineId = "cnc-01",
  selectedHotspotId,
  onSelectHotspot,
  onFaultCleared,
}) => {
  const viewerRef = useRef<any>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [clearedFaults, setClearedFaults] = useState<Record<string, string>>({});

  const machinePins = MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId);
const pins =
  machinePins.length > 0
    ? machinePins
    : MACHINE_HOTSPOTS.filter((h) => h.machineId === "cnc-01");
  const selected: MachineHotspot | null =
    pins.find((h) => h.id === selectedHotspotId) || null;

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    if (selected) {
      viewer.cameraTarget = selected.position;
      viewer.cameraOrbit = "auto auto 45%";
      viewer.autoRotate = false;
    } else {
      viewer.cameraTarget = "auto auto auto";
      viewer.cameraOrbit = "auto auto auto";
      viewer.autoRotate = true;
    }
  }, [selected, machineId]);

  const lotoSteps = selected ? LOTO_STEPS[selected.id] || [] : [];
  const completedCount = selected
    ? lotoSteps.filter((_, idx) => checkedSteps[`${selected.id}-${idx}`]).length
    : 0;
  const allLotoChecked =
    lotoSteps.length > 0 && completedCount === lotoSteps.length;
  const clearedTime = selected ? clearedFaults[selected.id] : undefined;

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClearFault = (pin: MachineHotspot) => {
    const time = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setClearedFaults((prev) => ({ ...prev, [pin.id]: time }));
    onFaultCleared?.(pin.machineId, pin.partName, pin.partCode);
  };

  const handleReopenFault = (pinId: string) => {
    setClearedFaults((prev) => {
      const next = { ...prev };
      delete next[pinId];
      return next;
    });
    setCheckedSteps((prev) => {
      const next = { ...prev };
      lotoSteps.forEach((_, idx) => {
        delete next[`${pinId}-${idx}`];
      });
      return next;
    });
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden relative">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80">
        <div>
          <h3 className="text-base font-bold text-[#14181E]">
            {title} — 3D Interactive Map
          </h3>
          <p className="text-xs text-slate-600">
            Click any pin on the 3D model or a part card below to zoom in and
            inspect it.
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-bold">
          {selected && (
            <button
              onClick={() => onSelectHotspot(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-[#14181E] hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset View
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 text-red-600">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Warning
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#FF6B00]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B00]" /> Part
          </span>
        </div>
      </div>

      {/* 3D Canvas — compact on phones, full height on tablets/desktops */}
      <div className="relative h-[320px] sm:h-[420px] w-full bg-[#ECE7DC]/60">
        <ModelViewer
          ref={viewerRef}
          src={modelUrl}
          alt={title}
          camera-controls
          auto-rotate
          interpolation-decay="200"
          shadow-intensity="1"
          style={{ width: "100%", height: "100%" }}
        >
          {pins.map((pin) => {
            const isSelected = pin.id === selectedHotspotId;
            const isCleared = !!clearedFaults[pin.id];
            return (
              <button
                key={pin.id}
                slot={`hotspot-${pin.id}`}
                data-position={pin.position}
                data-normal={pin.normal}
                onClick={() => onSelectHotspot(isSelected ? null : pin.id)}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-lg cursor-pointer transition ${
                  isSelected
                    ? "scale-125 ring-4 ring-[#14181E]/50 z-20"
                    : "hover:scale-110"
                } ${
                  isCleared
                    ? "bg-emerald-600 ring-4 ring-emerald-500/30"
                    : pin.type === "warning"
                    ? `bg-red-600 ${
                        isSelected ? "" : "ring-4 ring-red-600/30 animate-pulse"
                      }`
                    : `bg-[#FF6B00] ${
                        isSelected ? "" : "ring-4 ring-[#FF6B00]/25"
                      }`
                }`}
              >
                {isCleared ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : pin.type === "warning" ? (
                  <AlertTriangle className="h-3 w-3" />
                ) : (
                  <Wrench className="h-3 w-3" />
                )}
                {pin.partCode}
              </button>
            );
          })}
        </ModelViewer>
      </div>

      {/* Popup Card — stacks cleanly below canvas on mobile, floats bottom-right on desktop */}
      {selected && (
        <div className="relative sm:absolute sm:bottom-4 sm:right-4 z-10 w-full sm:w-80 rounded-b-2xl sm:rounded-2xl border-t sm:border border-slate-300 bg-white/95 p-4 shadow-xl backdrop-blur-md space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  clearedTime
                    ? "bg-emerald-100 text-emerald-700"
                    : selected.type === "warning"
                    ? "bg-red-100 text-red-700"
                    : "bg-[#FF6B00]/15 text-[#FF6B00]"
                }`}
              >
                {clearedTime
                  ? "Safety Verified"
                  : selected.type === "warning"
                  ? `${
                      selected.severity === "high" ? "Critical" : "Caution"
                    } Warning`
                  : "Machine Part"}
              </span>
              <h4 className="mt-1 text-sm font-extrabold text-[#14181E]">
                {selected.partName}
              </h4>
              <p className="text-[11px] font-mono text-slate-500">
                Code: {selected.partCode}
              </p>
            </div>
            <button
              onClick={() => onSelectHotspot(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">
            {selected.details}
          </p>

          {selected.whatNotToDo && !clearedTime && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <p className="text-[11px] font-semibold text-red-800 leading-snug">
                {selected.whatNotToDo}
              </p>
            </div>
          )}

          {/* LOTO Safety Sign-Off Checklist */}
          {lotoSteps.length > 0 && (
            <div
              className={`rounded-xl border p-2.5 space-y-2 ${
                clearedTime
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                  <ShieldCheck
                    className={`h-3.5 w-3.5 ${
                      clearedTime ? "text-emerald-600" : "text-[#FF6B00]"
                    }`}
                  />
                  LOTO Sign-Off
                </span>
                <span
                  className={`text-[10px] font-bold ${
                    clearedTime || allLotoChecked
                      ? "text-emerald-700"
                      : "text-slate-500"
                  }`}
                >
                  {clearedTime
                    ? `Cleared ${clearedTime}`
                    : `${completedCount}/${lotoSteps.length} Complete`}
                </span>
              </div>

              {clearedTime ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Fault cleared. Safety checks signed off.
                  </p>
                  <button
                    onClick={() => handleReopenFault(selected.id)}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    Re-open Checklist
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    {lotoSteps.map((step, idx) => {
                      const key = `${selected.id}-${idx}`;
                      return (
                        <label
                          key={key}
                          className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer select-none"
                        >
                          <input
                            type="checkbox"
                            checked={!!checkedSteps[key]}
                            onChange={() => toggleStep(key)}
                            className="mt-0.5 accent-[#FF6B00] cursor-pointer"
                          />
                          <span
                            className={
                              checkedSteps[key]
                                ? "line-through text-slate-400"
                                : ""
                            }
                          >
                            {step}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <button
                    disabled={!allLotoChecked}
                    onClick={() => handleClearFault(selected)}
                    className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      allLotoChecked
                        ? "bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-sm"
                        : "bg-slate-200 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    {allLotoChecked ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Clear Fault &amp; Sign Off
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        Complete LOTO to Clear Fault
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};