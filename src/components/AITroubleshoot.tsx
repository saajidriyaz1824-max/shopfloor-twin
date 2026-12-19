import React, { useState } from "react";
import { Search, Sparkles, MapPin, ShieldAlert, ArrowRight } from "lucide-react";
import { MACHINE_HOTSPOTS, type MachineHotspot } from "../data/hotspots";

interface AITroubleshootProps {
  machineId: string;
  onLocateIn3D: (machineId: string, pinId: string) => void;
}

const QUICK_FAULTS: Record<string, string[]> = {
  "cnc-01": [
    "Spindle humming above 4000 RPM",
    "Need to isolate main power",
    "Coolant level low",
    "Metal chips on worktable",
  ],
  "press-01": [
    "Oil seepage around manifold",
    "Oil temperature over 65°C",
    "Safety guard alignment check",
  ],
};

export const AITroubleshoot: React.FC<AITroubleshootProps> = ({
  machineId,
  onLocateIn3D,
}) => {
  const [query, setQuery] = useState("");
  const [matchedPin, setMatchedPin] = useState<MachineHotspot | null>(null);
  const [searched, setSearched] = useState(false);

  const machinePins = MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId);
  const suggestions = QUICK_FAULTS[machineId] || [];

  const runDiagnosis = (text: string) => {
    const q = text.toLowerCase().trim();
    if (!q) return;

    setQuery(text);
    setSearched(true);

    // Simple keyword match against the selected machine's hotspots
    const match =
      machinePins.find((pin) => {
        const haystack = `${pin.partName} ${pin.partCode} ${pin.details} ${pin.whatNotToDo || ""}`.toLowerCase();
        return q
          .split(/\s+/)
          .filter((word) => word.length > 2)
          .some((word) => haystack.includes(word));
      }) || machinePins[0] || null;

    setMatchedPin(match);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-5">
      <div className="flex items-center gap-2.5">
        <div className="rounded-xl bg-[#14181E] p-2 text-[#FF6B00]">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-extrabold text-[#14181E]">
            AI Fault Troubleshoot
          </h3>
          <p className="text-xs text-slate-600">
            Describe a fault or tap a quick symptom to get the SOP fix and jump straight to the 3D part.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runDiagnosis(query);
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., spindle humming, oil seepage, breaker lockout..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14181E] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
        >
          Diagnose
          <ArrowRight className="h-3.5 w-3.5 text-[#FF6B00]" />
        </button>
      </form>

      {/* Quick Fault Chips */}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((fault) => (
          <button
            key={fault}
            type="button"
            onClick={() => runDiagnosis(fault)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer transition"
          >
            {fault}
          </button>
        ))}
      </div>

      {/* AI Diagnosis Result Card */}
      {searched && matchedPin && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                Recommended SOP Match • {matchedPin.partCode}
              </span>
              <h4 className="mt-1.5 text-base font-extrabold text-[#14181E]">
                {matchedPin.partName}
              </h4>
            </div>

            <button
              onClick={() => onLocateIn3D(matchedPin.machineId, matchedPin.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-600 cursor-pointer transition"
            >
              <MapPin className="h-3.5 w-3.5" />
              Locate in 3D
            </button>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            {matchedPin.details}
          </p>

          {matchedPin.whatNotToDo && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <p className="text-xs font-semibold text-red-800">
                {matchedPin.whatNotToDo}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};