import React, { useState, useRef } from "react";
import {
  Sparkles,
  Send,
  Video,
  Bot,
  User,
  MapPin,
  ShieldCheck,
  Mic,
  MicOff,
  Volume2,
  Square,
  Globe,
} from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";
import { MACHINE_HOTSPOTS } from "../data/hotspots";

type LangCode = "en-IN" | "hi-IN" | "kn-IN";

const LANG_OPTIONS: { code: LangCode; label: string; aiName: string }[] = [
  { code: "en-IN", label: "English", aiName: "English" },
  { code: "hi-IN", label: "हिन्दी", aiName: "Hindi (Devanagari script)" },
  { code: "kn-IN", label: "ಕನ್ನಡ", aiName: "Kannada (Kannada script)" },
];

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  safetyNote?: string;
  videoUrl?: string;
  poweredByAI?: boolean;
  lang?: LangCode;
  locateTarget?: {
    machineId: string;
    pinId: string;
    partName: string;
  };
}

interface TroubleshootingChatProps {
  machineId: string;
  machineName: string;
  entries: HandoverEntry[];
  onLocateIn3D?: (machineId: string, pinId: string) => void;
}

const BUILTIN_FAULTS = [
  {
    keywords: [
      "oil",
      "leak",
      "lek",
      "seep",
      "oring",
      "o-ring",
      "manifold",
      "drip",
      "hydraulic",
    ],
    machineId: "press-01",
    pinId: "press-manifold",
    partName: "Main Manifold O-Ring",
    answer:
      "Oil leakage usually points to a worn or unseated Main Manifold O-Ring (HYD-OR-14) on the Hydraulic Press.\n\n1. Power OFF the hydraulic pump and confirm line pressure reads 0 bar.\n2. Inspect the manifold seal fittings for seepage or cracked O-rings.\n3. Replace the O-ring and wipe dry before re-pressurizing.",
    safetyNote: "Do NOT loosen fittings while the hydraulic line is pressurized.",
  },
  {
    keywords: [
      "temp",
      "heat",
      "hot",
      "gauge",
      "guage",
      "pressure",
      "overheat",
      "65",
    ],
    machineId: "press-01",
    pinId: "press-gauge",
    partName: "Oil Temp & Pressure Gauge",
    answer:
      "High temperature or abnormal pressure should be checked at the Oil Temp & Pressure Gauge (TMP-01).\n\n1. Normal operating range is 45°C–55°C.\n2. If oil exceeds 65°C, pause pressing and let the unit cool.\n3. Check that cooling fan/radiator vents are free of dust.",
    safetyNote: "Do NOT continue pressing cycles when oil exceeds 65°C.",
  },
  {
    keywords: ["ram", "platen", "guard", "piston", "jam", "stuck", "press"],
    machineId: "press-01",
    pinId: "press-ram",
    partName: "Hydraulic Ram / Platen",
    answer:
      "If the Hydraulic Ram / Platen (RAM-P2) is misaligned or sticking:\n\n1. Stop the cycle and mechanically block the ram.\n2. Verify safety guard alignment and check the piston rod for scoring.\n3. Clear any debris on the lower platen before restarting.",
    safetyNote:
      "Always mechanically block the ram before reaching into the platen area.",
  },
  {
    keywords: [
      "spindle",
      "spindl",
      "hum",
      "vibrat",
      "noise",
      "collet",
      "rpm",
      "chatter",
    ],
    machineId: "cnc-01",
    pinId: "cnc-spindle",
    partName: "SP-4000 Spindle Head",
    answer:
      "Humming or vibration on the SP-4000 Spindle Head (ER-32 Collet):\n\n1. Stop the spindle completely (0 RPM) and engage E-Stop.\n2. Clean chips/dust from the ER-32 collet nut and taper.\n3. Re-torque the collet nut to 45 Nm (do NOT over-torque).",
    safetyNote: "Never adjust the collet while the spindle is spinning.",
  },
  {
    keywords: [
      "breaker",
      "breker",
      "power",
      "trip",
      "electr",
      "off",
      "dead",
      "cb-2",
      "loto",
    ],
    machineId: "cnc-01",
    pinId: "cnc-breaker",
    partName: "Main Electrical Breaker",
    answer:
      "For power loss or a tripped breaker, inspect the Main Electrical Breaker (CB-2):\n\n1. Switch the main disconnect OFF.\n2. Apply your LOTO padlock and danger tag.\n3. Verify zero voltage before opening the rear cabinet.",
    safetyNote:
      "Do NOT open the rear cabinet without LOTO padlock & zero-voltage check.",
  },
  {
    keywords: [
      "coolant",
      "coolent",
      "pump",
      "tank",
      "filter",
      "flow",
      "e-204",
      "e204",
    ],
    machineId: "cnc-01",
    pinId: "cnc-coolant",
    partName: "Coolant Tank & Pump",
    answer:
      "For low coolant flow or E-204 coolant alerts, check the Coolant Tank & Pump (COOL-02):\n\n1. Verify tank fluid level is above the minimum mark.\n2. Clean metal shavings from the pump intake filter screen.\n3. Check coolant nozzles for blockage.",
  },
  {
    keywords: ["table", "bed", "clamp", "chip", "t-slot", "worktable"],
    machineId: "cnc-01",
    pinId: "cnc-bed",
    partName: "Worktable / T-Slot Bed",
    answer:
      "If clamping is uneven on the Worktable / T-Slot Bed (TBL-A1):\n\n1. Brush and vacuum all metal chips out of the T-slots.\n2. Check fixture flatness and tighten clamps evenly before running.",
  },
];

export const TroubleshootingChat: React.FC<TroubleshootingChatProps> = ({
  machineId,
  machineName,
  entries,
  onLocateIn3D,
}) => {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<LangCode>("en-IN");
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const selectedLangObj =
    LANG_OPTIONS.find((l) => l.code === language) || LANG_OPTIONS[0];

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const handleSpeak = (msg: Message) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Speech playback is not supported in this browser.");
      return;
    }

    if (speakingId === msg.id) {
      stopSpeech();
      return;
    }

    stopSpeech();
    const content = msg.safetyNote
      ? `${msg.text}. Safety warning: ${msg.safetyNote}`
      : msg.text;

    const utterance = new SpeechSynthesisUtterance(content);
    utterance.lang = msg.lang || language;
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const toggleMic = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input requires Chrome or Edge browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const findMatchingHotspot = (
    searchText: string,
    targetMachineId?: string
  ) => {
    const words = searchText
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);

    const pool = targetMachineId
      ? MACHINE_HOTSPOTS.filter((h) => h.machineId === targetMachineId)
      : MACHINE_HOTSPOTS;

    let bestPin = null;
    let bestScore = 0;

    for (const h of pool) {
      let score = 0;
      const nameAndCode = `${h.partName} ${h.partCode}`.toLowerCase();
      const details = `${h.details} ${h.whatNotToDo || ""}`.toLowerCase();

      for (const w of words) {
        if (nameAndCode.includes(w)) score += 3;
        else if (details.includes(w)) score += 1;
      }

      if (score > bestScore) {
        bestScore = score;
        bestPin = h;
      }
    }

    return bestScore > 0 ? bestPin : null;
  };

  const findBuiltInFault = (searchText: string) => {
    const q = searchText.toLowerCase();
    let best = null;
    let bestScore = 0;

    for (const item of BUILTIN_FAULTS) {
      const score = item.keywords.reduce(
        (acc, kw) => (q.includes(kw) ? acc + 1 : acc),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    return bestScore > 0 ? best : null;
  };

  const askGeminiAI = async (userQuestion: string): Promise<Message | null> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
    if (!apiKey) return null;

    const hotspotsContext = MACHINE_HOTSPOTS.map((h) => ({
      id: h.id,
      machineId: h.machineId,
      partName: h.partName,
      partCode: h.partCode,
      details: h.details,
      whatNotToDo: h.whatNotToDo,
    }));

    const handoversContext = entries.map((e) => ({
      operator: e.operator,
      shift: e.shift,
      summary: e.summary,
      timestamp: e.timestamp,
    }));

    const prompt = `
You are ShopFloor Twin AI, an expert industrial maintenance engineer assisting an operator on "${machineName}" (ID: ${machineId}).

Respond in ${selectedLangObj.aiName}. Keep recommendedPinId, recommendedMachineId, and recommendedPartName in exact English as provided below.

Available 3D Machine Hotspots (ALL machines):
${JSON.stringify(hotspotsContext, null, 2)}

Saved Shift Handover Logs for this machine:
${JSON.stringify(handoversContext, null, 2)}

Operator Question: "${userQuestion}"

Respond ONLY with valid JSON (no markdown fences) in this exact shape:
{
  "diagnosis": "Clear, concise, step-by-step troubleshooting guidance (2-4 short sentences or numbered steps) written in ${selectedLangObj.aiName}. Mention past handover logs if relevant.",
  "safetyNote": "One short critical safety warning / what NOT to do written in ${selectedLangObj.aiName}.",
  "recommendedPinId": "Exact id from Available 3D Machine Hotspots that best matches the fault (or null if none apply).",
  "recommendedMachineId": "Exact machineId of that pin (or null if none apply).",
  "recommendedPartName": "Exact partName of that pin (or null if none apply)."
}
`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!res.ok) return null;

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return null;

      const cleaned = rawText.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      const matchedEntry = entries.find((e) =>
        userQuestion
          .toLowerCase()
          .split(/\s+/)
          .some((w) => w.length > 3 && e.summary.toLowerCase().includes(w))
      );

      return {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: parsed.diagnosis || "Inspect the machine using the 3D SOP View.",
        safetyNote: parsed.safetyNote,
        videoUrl: matchedEntry?.videoUrl,
        poweredByAI: true,
        lang: language,
        locateTarget:
          parsed.recommendedPinId && parsed.recommendedMachineId
            ? {
                machineId: parsed.recommendedMachineId,
                pinId: parsed.recommendedPinId,
                partName: parsed.recommendedPartName || "Part",
              }
            : undefined,
      };
    } catch {
      return null;
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || loading) return;

    stopSpeech();

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: trimmed,
      lang: language,
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setLoading(true);

    const aiReply = await askGeminiAI(trimmed);
    if (aiReply) {
      setMessages((prev) => [...prev, aiReply]);
      setLoading(false);
      return;
    }

    const matchedHandover = entries.find((entry) =>
      trimmed
        .toLowerCase()
        .split(/\s+/)
        .some(
          (word) =>
            word.length > 2 && entry.summary.toLowerCase().includes(word)
        )
    );

    const builtIn = findBuiltInFault(trimmed);
    const matchedHotspot = findMatchingHotspot(
      matchedHandover ? `${trimmed} ${matchedHandover.summary}` : trimmed,
      matchedHandover?.machineId || machineId
    );

    let reply: Message;

    if (matchedHandover) {
      reply = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: `Past fix found on ${machineName}!\n\nOperator ${matchedHandover.operator} (${matchedHandover.shift}, ${matchedHandover.timestamp}) logged:\n"${matchedHandover.summary}"`,
        videoUrl: matchedHandover.videoUrl,
        lang: "en-IN",
        locateTarget: matchedHotspot
          ? {
              machineId: matchedHotspot.machineId,
              pinId: matchedHotspot.id,
              partName: matchedHotspot.partName,
            }
          : builtIn
          ? {
              machineId: builtIn.machineId,
              pinId: builtIn.pinId,
              partName: builtIn.partName,
            }
          : undefined,
      };
    } else if (builtIn) {
      const wrongMachineNote =
        builtIn.machineId !== machineId
          ? `Note: This fault matches the ${
              builtIn.machineId === "press-01"
                ? "Hydraulic Press (PRESS-01)"
                : "CNC Milling Machine (CNC-01)"
            }, not ${machineName}.\n\n`
          : "";

      reply = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: `${wrongMachineNote}${builtIn.answer}`,
        safetyNote: builtIn.safetyNote,
        lang: "en-IN",
        locateTarget: {
          machineId: builtIn.machineId,
          pinId: builtIn.pinId,
          partName: builtIn.partName,
        },
      };
    } else {
      reply = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: `No exact match found for "${trimmed}" on ${machineName}. Try asking about:\n• spindle vibration / humming\n• oil leakage / pressure gauge\n• coolant error / E-204\n• main breaker / LOTO\n• worktable / chips`,
        lang: "en-IN",
      };
    }

    setMessages((prev) => [...prev, reply]);
    setLoading(false);
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
              <Sparkles className="h-3 w-3" /> Gemini AI Voice Troubleshooting
            </span>
            <h3 className="text-lg font-bold text-[#1A1E24]">
              Ask About Any Fault or Error Code
            </h3>
            <p className="text-xs text-slate-600">
              Speak or type in English, हिन्दी, or ಕನ್ನಡ — listens to{" "}
              {machineName}&apos;s handover logs and 3D locations.
            </p>
          </div>

          {/* Language Selector */}
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm">
            <Globe className="h-3.5 w-3.5 text-[#FF6B00]" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LangCode)}
              className="bg-transparent text-xs font-bold text-[#1A1E24] focus:outline-none cursor-pointer"
            >
              {LANG_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-6 text-center text-sm text-slate-600">
              Tap the{" "}
              <span className="font-semibold text-[#FF6B00]">mic button</span>{" "}
              or type a question like{" "}
              <span className="font-semibold text-[#1A1E24]">
                &quot;spindle humming&quot;
              </span>
              ,{" "}
              <span className="font-semibold text-[#1A1E24]">
                &quot;oil leakage&quot;
              </span>
              , or{" "}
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
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap space-y-2.5 ${
                    msg.role === "user"
                      ? "bg-[#1A1E24] text-white"
                      : "border border-[#FF6B00]/25 bg-white/95 text-[#1A1E24] shadow-sm"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {msg.poweredByAI ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                          <Sparkles className="h-2.5 w-2.5" /> Live Gemini
                          Analysis
                        </span>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => handleSpeak(msg)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer transition ${
                          speakingId === msg.id
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {speakingId === msg.id ? (
                          <>
                            <Square className="h-2.5 w-2.5 fill-current" />
                            Stop
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            Listen
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <p className="leading-relaxed">{msg.text}</p>

                  {msg.safetyNote && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800 flex items-start gap-1.5">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                      <span>{msg.safetyNote}</span>
                    </div>
                  )}

                  {msg.locateTarget && onLocateIn3D && (
                    <button
                      onClick={() =>
                        onLocateIn3D(
                          msg.locateTarget!.machineId,
                          msg.locateTarget!.pinId
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#e55f00] cursor-pointer transition"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Locate {msg.locateTarget.partName} in 3D &amp; Start LOTO
                    </button>
                  )}

                  {msg.videoUrl && (
                    <div className="rounded-xl border border-slate-200 bg-white p-2 space-y-1">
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

          {loading && (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 pl-9">
              <span className="h-2 w-2 rounded-full bg-[#FF6B00] animate-ping" />
              Analyzing fault with Gemini AI...
            </div>
          )}
        </div>

        <form onSubmit={handleAsk} className="flex gap-2">
          <button
            type="button"
            onClick={toggleMic}
            title={listening ? "Stop listening" : "Speak fault"}
            className={`inline-flex items-center justify-center rounded-xl px-3 py-2 text-white shadow-sm cursor-pointer transition ${
              listening
                ? "bg-red-600 animate-pulse"
                : "bg-[#1A1E24] hover:bg-slate-800"
            }`}
          >
            {listening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              listening
                ? `Listening in ${selectedLangObj.label}...`
                : "Describe any fault, sound, leak, or error code..."
            }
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