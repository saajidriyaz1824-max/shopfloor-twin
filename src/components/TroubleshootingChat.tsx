import React, { useState } from "react";
import { Sparkles, Send, Video, Bot, User, MapPin } from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";
import { MACHINE_HOTSPOTS } from "../data/hotspots";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  videoUrl?: string;
  locateTarget?: {
    machineId: string;
    pinId: string;
    partName: string;
  };
}

interface TroubleshootingChatProps {
  machineName: string;
  entries: HandoverEntry[];
  onLocateIn3D?: (machineId: string, pinId: string) => void;
}

export const TroubleshootingChat: React.FC<TroubleshootingChatProps> = ({
  machineName,
  entries,
  onLocateIn3D,
}) => {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const findMatchingHotspot = (searchText: string, machineId?: string) => {
  const q = searchText.toLowerCase();
  const words = q.split(/\s+/).filter((w) => w.length > 2);

  const pool = machineId
    ? MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId)
    : MACHINE_HOTSPOTS;

  let bestPin = null;
  let bestScore = 0;

  for (const h of pool) {
    let score = 0;
    const nameAndCode = `${h.partName} ${h.partCode}`.toLowerCase();
    const details = `${h.details} ${h.whatNotToDo || ""}`.toLowerCase();

    for (const w of words) {
      if (nameAndCode.includes(w)) score += 3; // High priority for part name/code
      else if (details.includes(w)) score += 1; // Secondary priority for description
    }

    if (score > bestScore) {
      bestScore = score;
      bestPin = h;
    }
  }

  return bestScore > 0 ? bestPin : null;
};

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    const matched = entries.find((entry) =>
      trimmed
        .toLowerCase()
        .split(/\s+/)
        .some(
          (word) =>
            word.length > 3 && entry.summary.toLowerCase().includes(word)
        )
    );

    const currentMachineId =
      entries[0]?.machineId ||
      (machineName.toLowerCase().includes("press") ? "press-01" : "cnc-01");

    const matchedHotspot = findMatchingHotspot(
      matched ? `${trimmed} ${matched.summary}` : trimmed,
      matched?.machineId || currentMachineId
    );

    setTimeout(() => {
      const reply: Message = matched
        ? {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            text: `Past fix found on ${machineName}!\n\nOperator ${matched.operator} (${matched.shift}, ${matched.timestamp}) logged:\n"${matched.summary}"`,
            videoUrl: matched.videoUrl,
            locateTarget: matchedHotspot
              ? {
                  machineId: matchedHotspot.machineId,
                  pinId: matchedHotspot.id,
                  partName: matchedHotspot.partName,
                }
              : undefined,
          }
        : {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            text: `No exact handover match found yet for "${trimmed}" on ${machineName}. Check the 3D SOP View safety warnings or log a new fix in the Handover Log tab once resolved.`,
            locateTarget: matchedHotspot
              ? {
                  machineId: matchedHotspot.machineId,
                  pinId: matchedHotspot.id,
                  partName: matchedHotspot.partName,
                }
              : undefined,
          };

      setMessages((prev) => [...prev, reply]);
      setLoading(false);
    }, 450);
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
            <Sparkles className="h-3 w-3" /> Live AI Troubleshooting
          </span>
          <h3 className="text-lg font-bold text-[#1A1E24]">
            Ask About Any Fault or Error Code
          </h3>
          <p className="text-xs text-slate-600">
            Searches {machineName}&apos;s saved operator handovers and attached
            demo clips.
          </p>
        </div>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-6 text-center text-sm text-slate-600">
              Ask a question like{" "}
              <span className="font-semibold text-[#1A1E24]">
                &quot;spindle humming&quot;
              </span>{" "}
              or{" "}
              <span className="font-semibold text-[#1A1E24]">
                &quot;manifold O-ring&quot;
              </span>
              .
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B00] text-white">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#1A1E24] text-white"
                      : "border border-[#FF6B00]/25 bg-white/90 text-[#1A1E24]"
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.locateTarget && onLocateIn3D && (
                    <button
                      onClick={() =>
                        onLocateIn3D(
                          msg.locateTarget!.machineId,
                          msg.locateTarget!.pinId
                        )
                      }
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#e55f00] cursor-pointer transition"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Locate {msg.locateTarget.partName} in 3D
                    </button>
                  )}

                  {msg.videoUrl && (
                    <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-2 space-y-1">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF6B00]">
                        <Video className="h-3 w-3" /> Attached Demo Clip
                      </div>
                      <video
                        src={msg.videoUrl}
                        controls
                        className="w-full max-h-56 rounded-lg bg-black"
                      />
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[#1A1E24]">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe problem or enter error code..."
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#1A1E24] focus:border-[#FF6B00] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e55f00] shadow-md shadow-[#FF6B00]/25 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            Ask AI
          </button>
        </form>
      </div>
    </div>
  );
};