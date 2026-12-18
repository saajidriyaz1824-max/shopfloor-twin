import React, { useState } from "react";
import { PenSquare, CheckCircle2 } from "lucide-react";

export interface HandoverEntry {
  id: string;
  machineId: string;
  operator: string;
  shift: string;
  summary: string;
  timestamp: string;
}

interface HandoverFormProps {
  machineId: string;
  onAddEntry: (entry: HandoverEntry) => void;
}

export const HandoverForm: React.FC<HandoverFormProps> = ({
  machineId,
  onAddEntry,
}) => {
  const [operator, setOperator] = useState("");
  const [shift, setShift] = useState("Day Shift");
  const [summary, setSummary] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operator.trim() || !summary.trim()) return;

    onAddEntry({
      id: Date.now().toString(),
      machineId,
      operator: operator.trim(),
      shift,
      summary: summary.trim(),
      timestamp: new Date().toLocaleString(),
    });

    setOperator("");
    setSummary("");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PenSquare className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-bold text-slate-900">
            Operator Handover Log
          </h3>
        </div>
        {submitted && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Logged to Timeline
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Operator Name
          </label>
          <input
            type="text"
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
            placeholder="e.g., Ramesh K."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Shift
          </label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option>Day Shift</option>
            <option>Evening Shift</option>
            <option>Night Shift</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-600">
          What happened / What should the next operator watch out for?
        </label>
        <textarea
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Example: Coolant level dropped slightly around 2 PM; topped up to green line and bled air from valve #CP-204."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
      >
        Save Handover Entry
      </button>
    </form>
  );
};