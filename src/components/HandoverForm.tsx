import React, { useState } from "react";
import { PenSquare, CheckCircle2, Video } from "lucide-react";

export interface HandoverEntry {
  id: string;
  machineId: string;
  operator: string;
  shift: string;
  summary: string;
  timestamp: string;
  videoUrl?: string;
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
  const [videoUrl, setVideoUrl] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operator.trim() || !summary.trim()) return;

    onAddEntry({
      id: Date.now().toString(),
      machineId,
      operator: operator.trim(),
      shift,
      summary: summary.trim(),
      timestamp: new Date().toLocaleString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
      videoUrl: videoUrl.trim() || undefined,
    });

    setOperator("");
    setSummary("");
    setVideoUrl("");
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
    >
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-blue-700">
          <PenSquare className="h-3 w-3" /> Shift Handover Log
        </span>
        <h3 className="text-lg font-bold text-slate-900">
          Record a Problem &amp; Fix ({machineId.toUpperCase()})
        </h3>
        <p className="text-xs text-slate-500">
          Saved entries persist in this browser and are automatically recalled
          by AI Troubleshoot for the next operator.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Operator Name
          </label>
          <input
            type="text"
            required
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
            placeholder="e.g., Ramesh K."
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Shift
          </label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            <option value="Day Shift">Day Shift</option>
            <option value="Evening Shift">Evening Shift</option>
            <option value="Night Shift">Night Shift</option>
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Problem Faced &amp; Exact Fix
        </label>
        <textarea
          required
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="e.g., Spindle started humming above 4000 RPM. Cleaned ER-32 collet nut and re-torqued to 45 Nm."
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Video className="h-3.5 w-3.5 text-blue-600" />
          Short Demo Video Clip (Optional)
        </label>
        <input
          type="url"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="Paste direct .mp4 URL (e.g., https://.../fix-clip.mp4)"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        <input
          type="file"
          accept="video/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setVideoUrl(URL.createObjectURL(file));
          }}
          className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-200 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-300"
        />
        <p className="text-[11px] text-slate-400">
          Tip: Use a direct .mp4 link so it stays playable after refreshing the
          page. Local files work for your live demo session.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          Save Handover Log
        </button>

        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Saved &amp; synced to AI memory!
          </span>
        )}
      </div>
    </form>
  );
};