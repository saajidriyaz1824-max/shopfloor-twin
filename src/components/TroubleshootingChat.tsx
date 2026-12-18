import React, { useState } from "react";
import { Search, Sparkles, Loader2 } from "lucide-react";
import { askShopFloorAI } from "../lib/gemini";
import type { HandoverEntry } from "./HandoverForm";

interface Message {
  role: "user" | "ai";
  text: string;
  videoUrl?: string;
  videoLabel?: string;
}

export const TroubleshootingChat: React.FC<{
  machineId?: string;
  handoverLogs?: HandoverEntry[];
}> = ({ machineId = "cnc-01", handoverLogs = [] }) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const handleAsk = async (preset?: string) => {
    const text = (preset ?? query).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setQuery("");
    setLoading(true);

    try {
      const pastFixesText =
        handoverLogs.length > 0
          ? handoverLogs
              .map(
                (h) =>
                  `[${h.timestamp}] ${h.operator} (${h.shift}): ${h.summary}`
              )
              .join("\n")
          : "No past handover logs recorded yet.";

      const reply = await askShopFloorAI("troubleshoot", text, {
        machineId,
        machineName:
          machineId === "press-01"
            ? "Hydraulic Press — HP-500"
            : "CNC Milling Machine — Haas VF-2",
        pastFixes: pastFixesText,
      });

      const keywords = text
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 3);

      const matchedVideoLog = handoverLogs.find(
        (h) =>
          h.videoUrl &&
          keywords.some((kw) => h.summary.toLowerCase().includes(kw))
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: reply,
          videoUrl: matchedVideoLog?.videoUrl,
          videoLabel: matchedVideoLog
            ? `Past fix clip by ${matchedVideoLog.operator} (${matchedVideoLog.shift})`
            : undefined,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `Error: ${
            err instanceof Error ? err.message : "Request failed"
          }`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-blue-700">
          <Sparkles className="h-3 w-3" /> Live Gemini AI Troubleshooting
        </span>
        <h3 className="text-lg font-bold text-slate-900">
          Ask About Any Fault or Error Code
        </h3>
        <p className="text-xs text-slate-500">
          Powered by Gemini using this machine&apos;s live warnings, past
          operator fixes, and attached video clips.
        </p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            placeholder="Describe the problem or enter error code..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <button
          onClick={() => handleAsk()}
          disabled={loading}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ask AI"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          "E-204 coolant error",
          "Spindle vibration",
          "Hydraulic pressure drop",
        ].map((chip) => (
          <button
            key={chip}
            onClick={() => handleAsk(chip)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Try: {chip}
          </button>
        ))}
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-xl p-3.5 text-sm whitespace-pre-wrap ${
              m.role === "user"
                ? "ml-auto max-w-[85%] bg-slate-900 text-white"
                : "mr-auto max-w-[95%] border border-slate-200 bg-slate-50 text-slate-800"
            }`}
          >
            {m.text}
            {m.videoUrl && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-2">
                <p className="mb-1.5 text-[11px] font-bold text-blue-700">
                  🎥 {m.videoLabel || "Attached Fix Clip"}
                </p>
                <video
                  src={m.videoUrl}
                  controls
                  className="w-full max-h-60 rounded-lg bg-black"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};