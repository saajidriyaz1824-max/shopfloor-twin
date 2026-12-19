import React, { useState, useRef, useEffect } from "react";
import { Search, Sparkles, Box, Loader2, ArrowRight } from "lucide-react";
import type { GeneratedPart } from "./AddMachineModal";

export interface SearchableMachine {
  id: string;
  name: string;
  code: string;
  location: string;
  status: string;
  modelUrl: string;
  description?: string;
  isCustom?: boolean;
  generatedParts?: GeneratedPart[];
}

interface MachineSearchProps {
  machines: SearchableMachine[];
  onSelectMachine: (machine: SearchableMachine) => void;
  onCreateMachine: (machine: SearchableMachine) => void;
}

export const MachineSearch: React.FC<MachineSearchProps> = ({
  machines,
  onSelectMachine,
  onCreateMachine,
}) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const q = query.trim().toLowerCase();
  const matches = q
    ? machines.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q) ||
          (q === "hp" && m.id === "press-01") ||
          (q === "cnc" && m.id === "cnc-01")
      )
    : machines;

  const hasExactMatch =
    q.length > 0 &&
    machines.some(
      (m) => m.name.toLowerCase() === q || m.code.toLowerCase() === q
    );

  const handleGenerateNew = async () => {
    const trimmed = query.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18);
    const shortCode = trimmed
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);

    let description = `${trimmed} industrial unit onboarded via ShopFloor Twin AI search. Use the interactive schematic and AI Troubleshoot tab for maintenance and LOTO safety checks.`;
    let generatedParts: GeneratedPart[] = [];

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
    if (apiKey) {
      const prompt = `
You are an industrial maintenance engineer.
For the machine "${trimmed}", return ONLY valid JSON (no markdown fences) in this exact shape:
{
  "description": "2 short sentences describing what this machine does, its typical industrial use, and main maintenance focus.",
  "parts": [
    {
      "id": "short-id",
      "partName": "Real component name",
      "partCode": "MTR-01",
      "type": "warning",
      "severity": "high",
      "details": "1 short sentence describing what it does.",
      "whatNotToDo": "1 short safety warning.",
      "lotoSteps": ["Step 1", "Step 2", "Step 3"]
    }
  ]
}
Include exactly 5 parts ordered in logical operational flow (Input -> Process -> Conditioning -> Output -> Safety).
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
                temperature: 0.25,
                responseMimeType: "application/json",
              },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const cleaned = rawText.replace(/```json|```/g, "").trim();
            const parsed = JSON.parse(cleaned);
            if (parsed.description) description = parsed.description;

            const colors = ["#334155", "#1e293b", "#0f766e", "#0369a1", "#b45309"];
            const xs = [-110, -55, 0, 55, 110];
            if (Array.isArray(parsed.parts)) {
              generatedParts = parsed.parts.slice(0, 5).map((p: any, idx: number) => ({
                id: `${slug}-${p.id || idx}`,
                partName: p.partName || `Stage ${idx + 1}`,
                partCode: p.partCode || `STG-0${idx + 1}`,
                type: p.type === "warning" ? "warning" : "part",
                severity: p.severity === "high" ? "high" : "medium",
                details: p.details || "Inspect for wear and secure fasteners.",
                whatNotToDo: p.whatNotToDo || "Do not service while energized.",
                lotoSteps:
                  Array.isArray(p.lotoSteps) && p.lotoSteps.length > 0
                    ? p.lotoSteps.slice(0, 3)
                    : ["Power OFF unit", "Apply LOTO padlock", "Verify zero energy"],
                x: xs[idx] ?? 0,
                y: 10,
                z: 0,
                w: 50,
                h: 50,
                color: colors[idx] || "#334155",
              }));
            }
          }
        }
      } catch (err) {
        console.error("Search AI generation error:", err);
      }
    }

    const newMachine: SearchableMachine = {
      id: `${slug}-${Date.now().toString().slice(-3)}`,
      name: trimmed,
      code: `${shortCode}-01`,
      location: "Onboarded via AI Search",
      status: "Operational",
      modelUrl: "",
      description,
      isCustom: true,
      generatedParts,
    };

    onCreateMachine(newMachine);
    setQuery("");
    setOpen(false);
    setLoading(false);
  };

  return (
    <div ref={wrapRef} className="relative w-full sm:w-72">
      <div className="flex items-center rounded-xl border border-slate-600/60 bg-slate-900/90 px-3 py-1.5 text-white focus-within:border-[#FF6B00]">
        <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search machine (cnc, hp, boiler...)"
          className="w-full bg-transparent text-xs font-medium text-white placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-full sm:w-80 rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden z-50">
          {matches.length > 0 && (
            <div className="p-1.5 space-y-0.5 max-h-52 overflow-y-auto">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Available Machines
              </div>
              {matches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onSelectMachine(m);
                    setQuery("");
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-2.5 py-2 text-left hover:bg-slate-100 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Box
                      className={`h-4 w-4 ${
                        m.modelUrl ? "text-emerald-600" : "text-[#FF6B00]"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold text-[#14181E]">{m.name}</p>
                      <p className="text-[10px] font-mono text-slate-500">
                        {m.code} • {m.modelUrl ? "Real 3D Model" : "AI Schematic"}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {q && !hasExactMatch && (
            <div className="border-t border-slate-200 bg-orange-50/70 p-2.5">
              <button
                onClick={handleGenerateNew}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6B00] px-3 py-2 text-xs font-bold text-white hover:bg-[#e55f00] cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Generating overview &amp; 3D flow...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Explore &quot;{query.trim()}&quot; with Gemini AI
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};