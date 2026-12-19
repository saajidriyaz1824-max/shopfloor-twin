import React, { useState } from "react";
import { Sparkles, Send, Video, Bot, User } from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  videoUrl?: string;
}

interface TroubleshootingChatProps {
  machineName: string;
  entries: HandoverEntry[];
}

export const TroubleshootingChat: React.FC<TroubleshootingChatProps> = ({
  machineName,
  entries,
}) => {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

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

    setTimeout(() => {
      const reply: Message = matched
        ? {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            text: `Past fix found on ${machineName}!\n\nOperator ${matched.operator} (${matched.shift}, ${matched.timestamp}) logged:\n"${matched.summary}"`,
            videoUrl: matched.videoUrl,
          }
        : {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            text: `No exact handover match found yet for "${trimmed}" on ${machineName}. Check the 3D SOP View safety warnings or log a new fix in the Handover Log tab once resolved.`,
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
                &quot;spindle vibration&quot;
              </span>{" "}
              or{" "}
              <span className="font-semibold text-[#1A1E24]">
                &quot;E-204 coolant error&quot;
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