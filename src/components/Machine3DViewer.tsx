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
  Sparkles,
  Move3d,
} from "lucide-react";
import { MACHINE_HOTSPOTS, type MachineHotspot } from "../data/hotspots";
import type { GeneratedPart } from "./AddMachineModal";

const ModelViewer = "model-viewer" as any;

interface Machine3DViewerProps {
  modelUrl: string;
  title: string;
  machineId?: string;
  generatedParts?: GeneratedPart[];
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
  generatedParts,
  selectedHotspotId,
  onSelectHotspot,
  onFaultCleared,
}) => {
  const viewerRef = useRef<any>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [clearedFaults, setClearedFaults] = useState<Record<string, string>>({});

  // Interactive CSS 3D rotation state for AI-generated schematics
  const [rot, setRot] = useState({ x: -18, y: 26 });
  const dragRef = useRef<{ active: boolean; lx: number; ly: number }>({
    active: false,
    lx: 0,
    ly: 0,
  });

  const staticPins = MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId);
  const isSchematic = staticPins.length === 0;

  const displayParts: GeneratedPart[] =
    generatedParts && generatedParts.length > 0
      ? generatedParts
      : [
          {
            id: `${machineId}-motor`,
            partName: "Main Drive Motor",
            partCode: "MTR-01",
            type: "warning",
            severity: "high",
            details: `Primary drive unit for ${title}. Check for overheating or abnormal humming.`,
            whatNotToDo:
              "Do not open motor housing before locking out main power.",
            lotoSteps: [
              "Turn main disconnect switch OFF",
              "Apply LOTO padlock and danger tag",
              "Verify zero voltage",
            ],
            x: -60,
            y: 5,
            z: 10,
            w: 78,
            h: 56,
            color: "#334155",
          },
          {
            id: `${machineId}-panel`,
            partName: "Control & LOTO Panel",
            partCode: "CTL-02",
            type: "warning",
            severity: "high",
            details: "Emergency stop, gauges, and main isolation breaker.",
            whatNotToDo: "Never bypass interlocks or E-Stop circuits.",
            lotoSteps: [
              "Engage E-Stop button",
              "Isolate control breaker",
              "Confirm LEDs are off",
            ],
            x: 55,
            y: -15,
            z: 35,
            w: 66,
            h: 64,
            color: "#FF6B00",
          },
          {
            id: `${machineId}-core`,
            partName: "Core Operating Assembly",
            partCode: "ASM-03",
            type: "part",
            details: `Main mechanical section of ${title}. Inspect seals, fasteners, and wear surfaces.`,
            whatNotToDo: "Do not reach into moving assemblies while energized.",
            lotoSteps: [
              "Wait for zero motion",
              "Bleed residual pressure",
              "Install mechanical block",
            ],
            x: 0,
            y: 25,
            z: -20,
            w: 96,
            h: 46,
            color: "#475569",
          },
        ];

  const selectedStatic: MachineHotspot | null =
    staticPins.find((h) => h.id === selectedHotspotId) || null;
  const selectedGen: GeneratedPart | null = isSchematic
    ? displayParts.find((p) => p.id === selectedHotspotId) || null
    : null;

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || isSchematic) return;

    if (selectedStatic) {
      viewer.cameraTarget = selectedStatic.position;
      viewer.cameraOrbit = "auto auto 45%";
      viewer.autoRotate = false;
    } else {
      viewer.cameraTarget = "auto auto auto";
      viewer.cameraOrbit = "auto auto auto";
      viewer.autoRotate = true;
    }
  }, [selectedStatic, machineId, isSchematic]);

  const activeId = selectedStatic?.id || selectedGen?.id || null;
  const activeName = selectedStatic?.partName || selectedGen?.partName || "";
  const activeCode = selectedStatic?.partCode || selectedGen?.partCode || "";
  const activeType = selectedStatic?.type || selectedGen?.type || "part";
  const activeSeverity =
    selectedStatic?.severity || selectedGen?.severity || "medium";
  const activeDetails = selectedStatic?.details || selectedGen?.details || "";
  const activeWarning =
    selectedStatic?.whatNotToDo || selectedGen?.whatNotToDo || "";

  const lotoSteps = selectedStatic
    ? LOTO_STEPS[selectedStatic.id] || []
    : selectedGen?.lotoSteps || [];

  const completedCount = activeId
    ? lotoSteps.filter((_, idx) => checkedSteps[`${activeId}-${idx}`]).length
    : 0;
  const allLotoChecked =
    lotoSteps.length > 0 && completedCount === lotoSteps.length;
  const clearedTime = activeId ? clearedFaults[activeId] : undefined;

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClearFault = () => {
    if (!activeId) return;
    const time = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setClearedFaults((prev) => ({ ...prev, [activeId]: time }));
    onFaultCleared?.(machineId, activeName, activeCode);
  };

  const handleReopenFault = () => {
    if (!activeId) return;
    setClearedFaults((prev) => {
      const next = { ...prev };
      delete next[activeId];
      return next;
    });
    setCheckedSteps((prev) => {
      const next = { ...prev };
      lotoSteps.forEach((_, idx) => {
        delete next[`${activeId}-${idx}`];
      });
      return next;
    });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { active: true, lx: e.clientX, ly: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lx;
    const dy = e.clientY - dragRef.current.ly;
    dragRef.current.lx = e.clientX;
    dragRef.current.ly = e.clientY;
    setRot((r) => ({
      x: Math.max(-60, Math.min(20, r.x - dy * 0.45)),
      y: r.y + dx * 0.55,
    }));
  };
  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden relative">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-[#14181E]">
              {title} — 3D Interactive Map
            </h3>
            {isSchematic && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/12 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                <Sparkles className="h-3 w-3" /> AI 3D Schematic
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600">
            {isSchematic
              ? "Drag to rotate the Gemini-generated 3D schematic. Tap any block pin to inspect warnings & LOTO."
              : "Click any pin on the 3D model or a part card below to zoom in and inspect it."}
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-bold">
          {(activeId || isSchematic) && (
            <button
              onClick={() => {
                onSelectHotspot(null);
                setRot({ x: -18, y: 26 });
              }}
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

      {/* 3D Viewport */}
      <div className="relative h-[340px] sm:h-[430px] w-full bg-[#ECE7DC]/70 overflow-hidden select-none">
        {isSchematic ? (
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            className="flex h-full w-full items-center justify-center cursor-grab active:cursor-grabbing"
            style={{ perspective: "900px" }}
          >
            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold text-slate-600 shadow-sm">
              <Move3d className="h-3.5 w-3.5 text-[#FF6B00]" /> Drag to Rotate
            </div>

            {/* Rotating 3D Assembly */}
            <div
              className="relative"
              style={{
                width: "280px",
                height: "190px",
                transformStyle: "preserve-3d",
                transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
                transition: dragRef.current.active
                  ? "none"
                  : "transform 0.2s ease-out",
              }}
            >
              {/* Ground Chassis Baseplate */}
              <div
                className="absolute left-1/2 top-1/2 rounded-xl border-2 border-slate-500/50 bg-slate-800/15"
                style={{
                  width: "280px",
                  height: "170px",
                  transform:
                    "translate(-50%, -50%) translateY(65px) rotateX(90deg)",
                  backgroundImage:
                    "linear-gradient(to right, rgba(20,24,30,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,24,30,0.12) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />

              {displayParts.map((part) => {
                const isSelected = part.id === selectedHotspotId;
                const isCleared = !!clearedFaults[part.id];
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectHotspot(isSelected ? null : part.id);
                    }}
                    className={`absolute left-1/2 top-1/2 flex flex-col items-center justify-center rounded-xl border-2 p-2 text-white shadow-xl cursor-pointer transition-transform ${
                      isSelected
                        ? "border-white ring-4 ring-[#FF6B00]/60 z-30"
                        : isCleared
                        ? "border-emerald-300"
                        : part.type === "warning"
                        ? "border-red-300"
                        : "border-white/40"
                    }`}
                    style={{
                      width: `${part.w}px`,
                      height: `${part.h}px`,
                      backgroundColor: isCleared ? "#059669" : part.color,
                      transform: `translate(-50%, -50%) translate3d(${part.x}px, ${part.y}px, ${part.z}px) ${
                        isSelected ? "scale(1.12)" : ""
                      }`,
                    }}
                  >
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase ${
                        isCleared
                          ? "bg-emerald-900/50 text-emerald-100"
                          : part.type === "warning"
                          ? "bg-red-600 text-white"
                          : "bg-[#FF6B00] text-white"
                      }`}
                    >
                      {isCleared ? (
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      ) : part.type === "warning" ? (
                        <AlertTriangle className="h-2.5 w-2.5" />
                      ) : (
                        <Wrench className="h-2.5 w-2.5" />
                      )}
                      {part.partCode}
                    </span>
                    <span className="mt-1 text-[9px] font-bold leading-tight text-center line-clamp-2 opacity-95">
                      {part.partName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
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
            {staticPins.map((pin) => {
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
        )}
      </div>

      {/* Popup Inspector Card */}
      {activeId && (
        <div className="relative sm:absolute sm:bottom-4 sm:right-4 z-10 w-full sm:w-80 rounded-b-2xl sm:rounded-2xl border-t sm:border border-slate-300 bg-white/95 p-4 shadow-xl backdrop-blur-md space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  clearedTime
                    ? "bg-emerald-100 text-emerald-700"
                    : activeType === "warning"
                    ? "bg-red-100 text-red-700"
                    : "bg-[#FF6B00]/15 text-[#FF6B00]"
                }`}
              >
                {clearedTime
                  ? "Safety Verified"
                  : activeType === "warning"
                  ? `${activeSeverity === "high" ? "Critical" : "Caution"} Warning`
                  : "Machine Part"}
              </span>
              <h4 className="mt-1 text-sm font-extrabold text-[#14181E]">
                {activeName}
              </h4>
              <p className="text-[11px] font-mono text-slate-500">
                Code: {activeCode}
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
            {activeDetails}
          </p>

          {activeWarning && !clearedTime && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <p className="text-[11px] font-semibold text-red-800 leading-snug">
                {activeWarning}
              </p>
            </div>
          )}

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
                    onClick={handleReopenFault}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    Re-open Checklist
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    {lotoSteps.map((step, idx) => {
                      const key = `${activeId}-${idx}`;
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
                    onClick={handleClearFault}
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