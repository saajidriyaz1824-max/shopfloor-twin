import React, { useState } from "react";
import { Search, Wrench, CheckCircle2, AlertTriangle } from "lucide-react";

interface KnowledgeEntry {
  errorCode: string;
  keywords: string[];
  symptom: string;
  fix: string;
  loggedBy: string;
  verified: boolean;
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    errorCode: "E-204",
    keywords: ["coolant", "pump", "e-204", "overheat", "dry"],
    symptom: "Coolant pump overheating or low-pressure alarm during cut.",
    fix: "1. Pause cycle and check side sight-glass level. 2. Top up coolant to the green line. 3. Bleed air from the pump seal valve (#CP-204) before restarting.",
    loggedBy: "Prakash M. (Maintenance Lead)",
    verified: true,
  },
  {
    errorCode: "E-112",
    keywords: ["spindle", "vibration", "noise", "chatter", "e-112"],
    symptom: "High-pitched whine or chatter from spindle at 4000+ RPM.",
    fix: "1. Stop spindle completely (0 RPM). 2. Inspect collet nut for trapped metal burrs and clean with microfiber cloth. 3. Re-torque tool holder to 45 Nm.",
    loggedBy: "Ramesh K. (Senior Operator, 9 yrs)",
    verified: true,
  },
  {
    errorCode: "P-08",
    keywords: ["pressure", "hydraulic", "drop", "leak", "p-08"],
    symptom: "Hydraulic press ram drops slowly or fails to reach full tonnage.",
    fix: "1. Check oil temperature gauge (should be < 55°C). 2. Inspect main manifold O-ring for seepage. 3. Replace seal kit if pressure drops > 15 bar in 5 mins.",
    loggedBy: "Suresh B. (Day Shift Operator)",
    verified: false,
  },
];

export const TroubleshootingChat: React.FC = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<KnowledgeEntry | "not-found" | null>(null);

  const handleSearch = (searchTerm?: string) => {
    const q = (searchTerm ?? query).trim().toLowerCase();
    if (!q) return;

    const match = KNOWLEDGE_BASE.find(
      (entry) =>
        entry.errorCode.toLowerCase().includes(q) ||
        entry.keywords.some((k) => q.includes(k))
    );
    setResult(match || "not-found");
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
      <div>
        <span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700 mb-1">
          AI Troubleshooting Assistant (RAG)
        </span>
        <h3 className="text-xl font-bold text-slate-900">
          Search Past Operator Fixes
        </h3>
        <p className="text-sm text-slate-500">
          Enter an error code or symptom (e.g., <strong>E-204</strong>,{" "}
          <strong>vibration</strong>, or <strong>hydraulic leak</strong>).
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Describe the problem or enter error code..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <button
          onClick={() => handleSearch()}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          Find Fix
        </button>
      </div>

      {/* Quick Test Chips */}
      <div className="flex flex-wrap gap-2">
        {["E-204", "spindle vibration", "hydraulic leak"].map((chip) => (
          <button
            key={chip}
            onClick={() => {
              setQuery(chip);
              handleSearch(chip);
            }}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Try: {chip}
          </button>
        ))}
      </div>

      {/* Result Card */}
      {result && result !== "not-found" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-blue-700" />
              <span className="font-bold text-slate-900">
                Error {result.errorCode} Match
              </span>
            </div>
            {result.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified by Senior
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" /> Unverified Note
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600">
            <strong>Symptom:</strong> {result.symptom}
          </p>
          <div className="rounded-lg bg-white border border-blue-100 p-3 text-sm text-slate-800">
            <strong className="block text-xs uppercase text-blue-700 mb-1">
              Recommended Fix Steps
            </strong>
            {result.fix}
          </div>
          <p className="text-xs text-slate-500">
            Source: Past handover log by <strong>{result.loggedBy}</strong>
          </p>
        </div>
      )}

      {result === "not-found" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          No matching past fix found yet. Try searching <strong>E-204</strong>,{" "}
          <strong>vibration</strong>, or log a new handover entry so future operators have it!
        </div>
      )}
    </div>
  );
};