import React from "react";
import { History, User, Clock, Video, Trash2 } from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";

interface ExperienceTimelineProps {
  entries: HandoverEntry[];
  onDeleteEntry?: (id: string) => void;
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({
  entries,
  onDeleteEntry,
}) => {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
            <History className="h-3 w-3" /> Experience Timeline
          </span>
          <h3 className="text-lg font-bold text-[#1A1E24]">
            Past Operator Fixes &amp; Handovers
          </h3>
          <p className="text-xs text-slate-600">
            Every problem logged here is saved in this browser and automatically
            referenced by AI Troubleshoot.
          </p>
        </div>

        {entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-6 text-center text-sm text-slate-600">
            No handover logs recorded for this machine yet. Add one in the{" "}
            <span className="font-semibold text-[#1A1E24]">Handover Log</span>{" "}
            tab!
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-slate-200 bg-white/80 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[#1A1E24]">
                      <User className="h-3.5 w-3.5 text-[#FF6B00]" />
                      {entry.operator}
                    </span>
                    <span className="rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6B00]">
                      {entry.shift}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <Clock className="h-3 w-3" />
                      {entry.timestamp}
                    </span>
                    {onDeleteEntry && (
                      <button
                        onClick={() => onDeleteEntry(entry.id)}
                        title="Delete entry"
                        className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-800 whitespace-pre-wrap">
                  {entry.summary}
                </p>

                {entry.videoUrl && (
                  <div className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FF6B00]">
                      <Video className="h-3.5 w-3.5" />
                      Attached Demo Clip
                    </div>
                    <video
                      src={entry.videoUrl}
                      controls
                      className="w-full max-h-64 rounded-lg bg-black"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};