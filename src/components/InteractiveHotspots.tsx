import React from "react";
import { AlertTriangle, Wrench, ShieldAlert, Crosshair } from "lucide-react";
import { MACHINE_HOTSPOTS } from "../data/hotspots";

interface InteractiveHotspotsProps {
  machineId: string;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
}

export const InteractiveHotspots: React.FC<InteractiveHotspotsProps> = ({
  machineId,
  selectedHotspotId,
  onSelectHotspot,
}) => {
  const items = MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId);

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#14181E]">
              Marked Parts &amp; Safety Warnings
            </h3>
            <p className="text-xs text-slate-600">
              Select any item below to highlight its pin in the 3D view above.
            </p>
          </div>
          <span className="rounded-full bg-[#14181E] px-2.5 py-1 text-[11px] font-bold text-white">
            {items.length} Pins Mapped
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const isSelected = item.id === selectedHotspotId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectHotspot(isSelected ? null : item.id)}
                className={`text-left rounded-xl border p-4 transition cursor-pointer space-y-2 ${
                  isSelected
                    ? item.type === "warning"
                      ? "border-red-500 bg-red-50/90 ring-2 ring-red-500/25 shadow-md"
                      : "border-[#FF6B00] bg-orange-50/90 ring-2 ring-[#FF6B00]/25 shadow-md"
                    : "border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.type === "warning"
                          ? "bg-red-100 text-red-700"
                          : "bg-[#FF6B00]/15 text-[#FF6B00]"
                      }`}
                    >
                      {item.type === "warning" ? (
                        <AlertTriangle className="h-3 w-3" />
                      ) : (
                        <Wrench className="h-3 w-3" />
                      )}
                      {item.type === "warning" ? "Warning" : "Part"}
                    </span>
                    <h4 className="text-sm font-extrabold text-[#14181E]">
                      {item.partName}
                    </h4>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                    <Crosshair className="h-3 w-3" />
                    {item.partCode}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {item.details}
                </p>

                {item.whatNotToDo && (
                  <div className="flex items-start gap-1.5 rounded-lg bg-red-50/90 border border-red-200/80 px-2.5 py-1.5">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-red-600 mt-0.5" />
                    <span className="text-[11px] font-semibold text-red-800">
                      {item.whatNotToDo}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};