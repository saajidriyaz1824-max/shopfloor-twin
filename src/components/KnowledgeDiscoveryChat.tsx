import React, { useState } from "react";
import { Sparkles, Send, Loader2, Lightbulb } from "lucide-react";
import { askShopFloorAI } from "../lib/gemini";
import { VoiceMicButton } from "./VoiceMicButton";

interface Message {
  role: "user" | "ai";
  text: string;
}

type VoiceLang = "en-IN" | "kn-IN" | "hi-IN";

const DISCOVERY_PROMPTS: Record<string, string[]> = {
  "cnc-01": [
    "Before the spindle fails, you hear a faint tick around 4000 RPM.",
    "Always leave the coolant pump on 2 minutes before starting a deep cut.",
    "On rainy days, the ER-32 collet needs slightly less torque or it binds.",
  ],
  "press-01": [
    "The ram hesitates slightly when the hydraulic oil is cold in the morning.",
    "Listen for a soft hiss near manifold O-ring #HY-108 before pressure drops.",
    "Operators forget to bleed trapped air after changing the return filter.",
  ],
};

export const KnowledgeDiscoveryChat: React.FC<{ machineId?: string }> = ({
  machineId = "cnc-01",
}) => {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceLang, setVoiceLang] = useState<VoiceLang>("en-IN");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Share a tip, trick, or subtle warning sign you've learned on this machine. Type it or tap the mic to speak in English, Kannada, or Hindi.",
    },
  ]);

  const handleSend = async (preset?: string) => {
    const text = (preset ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const reply = await askShopFloorAI("discovery", text, {
        machineId,
        machineName:
          machineId === "press-01"
            ? "Hydraulic Press — HP-500"
            : "CNC Milling Machine — Haas VF-2",
      });
      setMessages((prev) => [...prev, { role: "ai", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `Error: ${err instanceof Error ? err.message : "Request failed"}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickTips = DISCOVERY_PROMPTS[machineId] || DISCOVERY_PROMPTS["cnc-01"];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-700">
            <Sparkles className="h-3 w-3" /> Live Gemini AI Discovery
          </span>
          <h3 className="text-lg font-bold text-slate-900">
            Capture Hidden Shop-Floor Knowledge
          </h3>
          <p className="text-xs text-slate-500">
            Interview retiring or senior technicians by typing or speaking directly into the log.
          </p>
        </div>

        <select
          value={voiceLang}
          onChange={(e) => setVoiceLang(e.target.value as VoiceLang)}
          className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-amber-500 focus:outline-none"
          aria-label="Voice input language"
        >
          <option value="en-IN">Voice: English</option>
          <option value="kn-IN">Voice: ಕನ್ನಡ (Kannada)</option>
          <option value="hi-IN">Voice: हिन्दी (Hindi)</option>
        </select>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-xl p-3.5 text-sm whitespace-pre-wrap ${
              m.role === "user"
                ? "ml-auto max-w-[85%] bg-slate-900 text-white"
                : "mr-auto max-w-[95%] border border-amber-200/70 bg-amber-50/40 text-slate-800"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {quickTips.map((tip) => (
          <button
            key={tip}
            onClick={() => handleSend(tip)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer text-left"
          >
            <Lightbulb className="h-3 w-3 text-amber-500 shrink-0" />
            <span>{tip}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type or tap the mic to speak a shop-floor trick..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
        />
        <VoiceMicButton
          lang={voiceLang}
          onTranscript={(spoken) =>
            setInput((prev) => (prev ? `${prev} ${spoken}` : spoken))
          }
        />
        <button
          onClick={() => handleSend()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          <span>Send</span>
        </button>
      </div>
    </div>
  );
};