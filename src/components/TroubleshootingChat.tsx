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

const BUILTIN_FAULTS = [
  {
    keywords: ["oil", "leak", "lek", "seep", "oring", "o-ring", "manifold", "drip", "hydraulic"],
    machineId: "press-01",
    pinId: "press-manifold",
    partName: "Main Manifold O-Ring",
    answer:
      "Oil leakage usually points to a worn or unseated **Main Manifold O-Ring (HYD-OR-14)** on the **Hydraulic Press**.\n\n1. Power OFF the hydraulic pump and confirm line pressure reads 0 bar.\n2. Inspect the manifold seal fittings for seepage or cracked O-rings.\n3. Replace the O-ring and wipe dry before re-pressurizing.\n\nSafety: Do NOT loosen fittings while the hydraulic line is pressurized.",
  },
  {
    keywords: ["temp", "heat", "hot", "gauge", "guage", "pressure", "overheat", "65"],
    machineId: "press-01",
    pinId: "press-gauge",
    partName: "Oil Temp & Pressure Gauge",
    answer:
      "High temperature or abnormal pressure should be checked at the **Oil Temp & Pressure Gauge (TMP-01)**.\n\n1. Normal operating range is 45°C–55°C.\n2. If oil exceeds 65°C, pause pressing and let the unit cool.\n3. Check that cooling fan/radiator vents are free of dust.",
  },
  {
    keywords: ["ram", "platen", "guard", "piston", "jam", "stuck", "press"],
    machineId: "press-01",
    pinId: "press-ram",
    partName: "Hydraulic Ram / Platen",
    answer:
      "If the **Hydraulic Ram / Platen (RAM-P2)** is misaligned or sticking:\n\n1. Stop the cycle and mechanically block the ram.\n2. Verify safety guard alignment and check the piston rod for scoring.\n3. Clear any debris on the lower platen before restarting.",
  },
  {
    keywords: ["spindle", "spindl", "hum", "vibrat", "noise", "collet", "rpm", "chatter"],
    machineId: "cnc-01",
    pinId: "cnc-spindle",
    partName: "SP-4000 Spindle Head",
    answer:
      "Humming or vibration on the **SP-4000 Spindle Head (ER-32 Collet)**:\n\n1. Stop the spindle completely (0 RPM) and engage E-Stop.\n2. Clean chips/dust from the ER-32 collet nut and taper.\n3. Re-torque the collet nut to 45 Nm (do NOT over-torque).",
  },
  {
    keywords: ["breaker", "breker", "power", "trip", "electr", "off", "dead", "cb-2", "loto"],
    machineId: "cnc-01",
    pinId: "cnc-breaker",
    partName: "Main Electrical Breaker",
    answer:
      "For power loss or a tripped breaker, inspect the **Main Electrical Breaker (CB-2)**:\n\n1. Switch the main disconnect OFF.\n2. Apply your LOTO padlock and danger tag.\n3. Verify zero voltage before opening the rear cabinet.",
  },
  {
    keywords: ["coolant", "coolent", "pump", "tank", "filter", "flow", "e-204", "e204"],
    machineId: "cnc-01",
    pinId: "cnc-coolant",
    partName: "Coolant Tank & Pump",
    answer:
      "For low coolant flow or **E-204** coolant alerts, check the **Coolant Tank & Pump (COOL-02)**:\n\n1. Verify tank fluid level is above the minimum mark.\n2. Clean metal shavings from the pump intake filter screen.\n3. Check coolant nozzles for blockage.",
  },
  {
    keywords: ["table", "bed", "clamp", "chip", "t-slot", "worktable"],
    machineId: "cnc-01",
    pinId: "cnc-bed",
    partName: "Worktable / T-Slot Bed",
    answer:
      "If clamping is uneven on the **Worktable / T-Slot Bed (TBL-A1)**:\n\n1. Brush and vacuum all metal chips out of the T-slots.\n2. Check fixture flatness and tighten clamps evenly before running.",
  },
];

export const TroubleshootingChat: React.FC<TroubleshootingChatProps> = ({
  machineName,
  entries,
  onLocateIn3D,
}) => {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const findMatchingHotspot = (searchText: string, machineId?: string) => {
    const words = searchText
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);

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

    const currentMachineId = machineName.toLowerCase().includes("press")
      ? "press-01"
      : "cnc-01";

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
      matchedHandover?.machineId || currentMachineId
    );

    setTimeout(() => {
      let reply: Message;

      if (matchedHandover) {
        reply = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          text: `Past fix found on ${machineName}!\n\nOperator ${matchedHandover.operator} (${matchedHandover.shift}, ${matchedHandover.timestamp}) logged:\n"${matchedHandover.summary}"`,
          videoUrl: matchedHandover.videoUrl,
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
          builtIn.machineId !== currentMachineId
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
        };
      }

      setMessages((prev) => [...prev, reply]);
      setLoading(false);
    }, 350);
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
            Searches {machineName}&apos;s saved operator handovers, attached
            demo clips, and built-in SOP diagnostics.
          </p>
        </div>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-6 text-center text-sm text-slate-600">
              Ask a question like{" "}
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