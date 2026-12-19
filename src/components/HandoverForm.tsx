import React, { useState } from "react";
import { ClipboardPlus, Video } from "lucide-react";

export interface HandoverEntry {
  id: string;
  machineId: string;
  operator: string;
  shift: string;
  summary: string;
  videoUrl?: string;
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
  const [shift, setShift] = useState("Morning Shift");
  const [summary, setSummary] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operator.trim() || !summary.trim()) return;

    const newEntry: HandoverEntry = {
      id: Date.now().toString(),
      machineId,
      operator: operator.trim(),
      shift,
      summary: summary.trim(),
      videoUrl: videoUrl.trim() || undefined,
      timestamp: new Date().toLocaleString(),
    };

    onAddEntry(newEntry);
    setOperator("");
    setSummary("");
    setVideoUrl("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-2xl overflow-hidden"
    >
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
            <ClipboardPlus className="h-3 w-3" /> Shift Handover Log
          </span>
          <h3 className="text-lg font-bold text-[#1A1E24]">
            Log a Fix or Machine Observation
          </h3>
          <p className="text-xs text-slate-600">
            Save operator knowledge directly to this machine so AI Troubleshoot
            can recall it on the next shift.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#1A1E24]">
              Operator Name
            </label>
            <input
              type="text"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              placeholder="e.g., Ramesh K."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#1A1E24] focus:border-[#FF6B00] focus:outline-none"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#1A1E24]">
              Shift
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#1A1E24] focus:border-[#FF6B00] focus:outline-none"
            >
              <option>Morning Shift</option>
              <option>Afternoon Shift</option>
              <option>Night Shift</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1E24]">
            Problem &amp; Fix Summary
          </label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
            placeholder="Describe the error code, symptom, and the exact fix that worked..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#1A1E24] focus:border-[#FF6B00] focus:outline-none"
            required
          />
        </div>

        <div className="space-y-1">
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1E24]">
            <Video className="h-3.5 w-3.5 text-[#FF6B00]" />
            Demo Video Clip URL (optional)
          </label>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://example.com/fix-demo.mp4"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#1A1E24] focus:border-[#FF6B00] focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl bg-[#FF6B00] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e55f00] shadow-md shadow-[#FF6B00]/25 cursor-pointer"
          >
            Save Handover Log
          </button>
        </div>
      </div>
    </form>
  );
};