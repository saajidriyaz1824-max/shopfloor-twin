import React, { useState, useMemo } from "react";
import {
  Database,
  Search,
  CheckCircle2,
  Wrench,
  Clock,
  ShieldCheck,
  User,
} from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";
import type { SearchableMachine } from "./MachineSearch";

interface TroubleshootingDBViewProps {
  entries: HandoverEntry[];
  machines: SearchableMachine[];
  onOpenMachine: (machineId: string) => void;
}

type StatusFilter = "All" | "Resolved (LOTO)" | "Shift Handover";

export const TroubleshootingDBView: React.FC<TroubleshootingDBViewProps> = ({
  entries,
  machines,
  onOpenMachine,
}) => {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [machineFilter, setMachineFilter] = useState<string>("all");

  const machineMap = useMemo(() => {
    const map: Record<string, SearchableMachine> = {};
    for (const m of machines) map[m.id] = m;
    return map;
  }, [machines]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const isLoto = entry.operator.toLowerCase().includes("loto");
      if (statusFilter === "Resolved (LOTO)" && !isLoto) return false;
      if (statusFilter === "Shift Handover" && isLoto) return false;
      if (machineFilter !== "all" && entry.machineId !== machineFilter)
        return false;

      if (!q) return true;
      const machineName = machineMap[entry.machineId]?.name || "";
      const machineCode = machineMap[entry.machineId]?.code || "";
      return (
        entry.summary.toLowerCase().includes(q) ||
        entry.operator.toLowerCase().includes(q) ||
        entry.shift.toLowerCase().includes(q) ||
        machineName.toLowerCase().includes(q) ||
        machineCode.toLowerCase().includes(q)
      );
    });
  }, [entries, query, statusFilter, machineFilter, machineMap]);

  const resolvedCount = entries.filter((e) =>
    e.operator.toLowerCase().includes("loto")
  ).length;

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
              <Database className="h-3 w-3" /> Plant-Wide Knowledge Base
            </span>
            <h3 className="text-lg font-bold text-[#14181E]">
              Troubleshooting DB &amp; Resolved Issues
            </h3>
            <p className="text-xs text-slate-600">
              Search across all machines, operator fixes, and LOTO-verified
              fault clearances.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              {entries.length} Total Logs
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800 inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {resolvedCount} LOTO Resolved
            </span>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search fault, part code, operator, or machine..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none"
            />
          </div>

          <select
            value={machineFilter}
            onChange={(e) => setMachineFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#14181E] focus:border-[#FF6B00] focus:outline-none cursor-pointer"
          >
            <option value="all">All Machines</option>
            {machines.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.code})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", "Resolved (LOTO)", "Shift Handover"] as StatusFilter[]).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer transition ${
                  statusFilter === st
                    ? "bg-[#14181E] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-600">
            No matching faults or resolved logs found.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((entry) => {
              const isLoto = entry.operator.toLowerCase().includes("loto");
              const m = machineMap[entry.machineId];
              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border bg-white/95 p-4 shadow-sm space-y-2 ${
                    isLoto ? "border-emerald-200" : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenMachine(entry.machineId)}
                        className="rounded-md bg-[#14181E] px-2 py-0.5 font-mono text-[10px] font-bold text-white hover:bg-[#FF6B00] transition cursor-pointer"
                      >
                        {m ? `${m.code} • ${m.name}` : entry.machineId}
                      </button>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          isLoto
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#FF6B00]/12 text-[#FF6B00]"
                        }`}
                      >
                        {isLoto ? (
                          <>
                            <ShieldCheck className="h-3 w-3" /> Resolved (LOTO)
                          </>
                        ) : (
                          <>
                            <Wrench className="h-3 w-3" /> Handover Fix
                          </>
                        )}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <Clock className="h-3 w-3" />
                      {entry.timestamp}
                    </span>
                  </div>

                  <p className="text-sm text-[#14181E] leading-relaxed">
                    {entry.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {entry.operator}
                    </span>
                    <span>• {entry.shift}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};