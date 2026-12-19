import React, { useRef, useEffect } from "react";
import { AlertTriangle, Wrench, X, ShieldAlert, RotateCcw } from "lucide-react";
import { MACHINE_HOTSPOTS, type MachineHotspot } from "../data/hotspots";

const ModelViewer = "model-viewer" as any;

interface Machine3DViewerProps {
  modelUrl: string;
  title: string;
  machineId?: string;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
}

export const Machine3DViewer: React.FC<Machine3DViewerProps> = ({
  modelUrl,
  title,
  machineId = "cnc-01",
  selectedHotspotId,
  onSelectHotspot,
}) => {
  const viewerRef = useRef<any>(null);
  const pins = MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId);
  const selected: MachineHotspot | null =
    pins.find((h) => h.id === selectedHotspotId) || null;

  // Smoothly zoom the 3D camera to the selected hotspot (or reset when cleared)
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    if (selected) {
      // Move camera target directly to the pin's exact 3D coordinates
      viewer.cameraTarget = selected.position;
      // Zoom in closer (adjust the 3rd value if too close/far for your model)
      viewer.cameraOrbit = "auto auto 45%";
      viewer.autoRotate = false;
    } else {
      // Reset back to full machine view
      viewer.cameraTarget = "auto auto auto";
      viewer.cameraOrbit = "auto auto auto";
      viewer.autoRotate = true;
    }
  }, [selected, machineId]);

  return (
    <div className="glass-panel rounded-2xl overflow-hidden relative">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80">
        <div>
          <h3 className="text-base font-bold text-[#14181E]">
            {title} — 3D Interactive Map
          </h3>
          <p className="text-xs text-slate-600">
            Click any pin on the 3D model or a part card below to zoom in and inspect it.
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

      <div className="relative h-[420px] w-full bg-[#ECE7DC]/60">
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
                  pin.type === "warning"
                    ? `bg-red-600 ${
                        isSelected ? "" : "ring-4 ring-red-600/30 animate-pulse"
                      }`
                    : `bg-[#FF6B00] ${
                        isSelected ? "" : "ring-4 ring-[#FF6B00]/25"
                      }`
                }`}
              >
                {pin.type === "warning" ? (
                  <AlertTriangle className="h-3 w-3" />
                ) : (
                  <Wrench className="h-3 w-3" />
                )}
                {pin.partCode}
              </button>
            );
          })}
        </ModelViewer>

        {selected && (
          <div className="absolute bottom-4 right-4 z-10 w-80 max-w-[calc(100%-2rem)] rounded-2xl border border-slate-300 bg-white/92 p-4 shadow-xl backdrop-blur-md space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    selected.type === "warning"
                      ? "bg-red-100 text-red-700"
                      : "bg-[#FF6B00]/15 text-[#FF6B00]"
                  }`}
                >
                  {selected.type === "warning"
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

            {selected.whatNotToDo && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                <p className="text-[11px] font-semibold text-red-800 leading-snug">
                  {selected.whatNotToDo}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};