import React from "react";
import { History, User, Clock } from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";

interface ExperienceTimelineProps {
  entries: HandoverEntry[];
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({
  entries,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-bold text-slate-900">
          Machine Experience Timeline
        </h3>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">
          No handover notes logged for this machine yet. Add one in the Handover Log tab!
        </p>
      ) : (
        <div className="space-y-3 border-l-2 border-blue-200 pl-4">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="relative rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <span className="absolute -left-[23px] top-4 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white" />
              <p className="text-sm text-slate-800">{entry.summary}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <User className="h-3.5 w-3.5" /> {entry.operator} ({entry.shift})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {entry.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};