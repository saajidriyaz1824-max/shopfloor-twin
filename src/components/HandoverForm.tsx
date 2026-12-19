import React, { useState } from "react";
import { PenSquare, Video, CheckCircle2, X } from "lucide-react";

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
  const [videoUrl, setVideoUrl] = useState<string | undefined>(undefined);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert("Please use a video clip under 3 MB so it stays saved in localStorage.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setVideoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operator.trim() || !summary.trim()) return;

    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const formattedTime = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    const newEntry: HandoverEntry = {
      id: Date.now().toString(),
      machineId,
      operator: operator.trim(),
      shift,
      summary: summary.trim(),
      timestamp: `${formattedDate} • ${formattedTime}`,
      videoUrl,
    };

    onAddEntry(newEntry);
    setOperator("");
    setSummary("");
    setVideoUrl(undefined);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#14181E] flex items-center gap-2">
              <PenSquare className="h-5 w-5 text-[#FF6B00]" />
              Log Shift Handover
            </h3>
            <p className="text-xs text-slate-600">
              Saved directly to browser storage so notes and demo clips persist across refreshes.
            </p>
          </div>
          {savedMsg && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Operator Name
            </label>
            <input
              type="text"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              placeholder="e.g., Ramesh K."
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Shift
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none cursor-pointer"
            >
              <option value="Day Shift">Day Shift</option>
              <option value="Evening Shift">Evening Shift</option>
              <option value="Night Shift">Night Shift</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Fault / Fix Summary
          </label>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe what happened, the part checked, and the fix applied..."
            rows={4}
            required
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#14181E] focus:border-[#FF6B00] focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Attach Demo Video Clip (Optional, max ~3 MB)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-400 bg-white/80 px-4 py-2 text-xs font-bold text-slate-700 hover:border-[#FF6B00] hover:text-[#FF6B00] cursor-pointer transition">
              <Video className="h-4 w-4" />
              {videoUrl ? "Change Video Clip" : "Choose Video File"}
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="hidden"
              />
            </label>

            {videoUrl && (
              <button
                type="button"
                onClick={() => setVideoUrl(undefined)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Remove Clip
              </button>
            )}
          </div>

          {videoUrl && (
            <video
              src={videoUrl}
              controls
              className="mt-3 w-full max-h-56 rounded-xl bg-black border border-slate-200"
            />
          )}
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6B00] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#FF6B00]/25 hover:bg-[#e55f00] transition cursor-pointer"
        >
          Save Handover Entry
        </button>
      </form>
    </div>
  );
};