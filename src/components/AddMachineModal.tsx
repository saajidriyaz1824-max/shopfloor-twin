import React, { useState } from "react";
import { Plus, X, Sparkles, Loader2 } from "lucide-react";

export interface GeneratedPart {
  id: string;
  partName: string;
  partCode: string;
  type: "part" | "warning";
  severity?: "high" | "medium";
  details: string;
  whatNotToDo: string;
  lotoSteps: string[];
  x: number; // -110 to 110
  y: number; // -70 to 70
  z: number; // -70 to 70
  w: number; // width in px
  h: number; // height in px
  color: string;
}

export interface DynamicMachine {
  id: string;
  name: string;
  code: string;
  location: string;
  status: string;
  modelUrl: string;
  isCustom?: boolean;
  generatedParts?: GeneratedPart[];
}

interface AddMachineModalProps {
  onAdd: (machine: DynamicMachine) => void;
  onClose: () => void;
}

const FALLBACK_PARTS = (slug: string, machineName: string): GeneratedPart[] => [
  {
    id: `${slug}-motor`,
    partName: "Main Drive Motor",
    partCode: "MTR-01",
    type: "warning",
    severity: "high",
    details: `Primary electrical drive unit powering the ${machineName}. Check for overheating or abnormal humming.`,
    whatNotToDo: "Do not open motor housing before locking out main power.",
    lotoSteps: [
      "Turn main disconnect switch OFF",
      "Apply LOTO padlock and danger tag",
      "Verify zero voltage with multimeter",
    ],
    x: -55,
    y: 10,
    z: 10,
    w: 75,
    h: 55,
    color: "#334155",
  },
  {
    id: `${slug}-panel`,
    partName: "Control & LOTO Panel",
    partCode: "CTL-02",
    type: "warning",
    severity: "high",
    details: "Emergency stop, status gauges, and main isolation breaker.",
    whatNotToDo: "Never bypass interlocks or E-Stop circuits.",
    lotoSteps: [
      "Engage E-Stop button",
      "Isolate control circuit breaker",
      "Confirm indicator LEDs are dark",
    ],
    x: 45,
    y: -15,
    z: 35,
    w: 60,
    h: 65,
    color: "#FF6B00",
  },
  {
    id: `${slug}-core`,
    partName: "Core Operating Assembly",
    partCode: "ASM-03",
    type: "part",
    details: `Main mechanical working section of the ${machineName}. Inspect seals, fasteners, and wear surfaces.`,
    whatNotToDo: "Do not reach into moving assemblies while energized.",
    lotoSteps: [
      "Wait for all motion to reach zero",
      "Bleed residual pressure if applicable",
      "Install mechanical safety block",
    ],
    x: 0,
    y: 25,
    z: -15,
    w: 95,
    h: 45,
    color: "#475569",
  },
];

export const AddMachineModal: React.FC<AddMachineModalProps> = ({
  onAdd,
  onClose,
}) => {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("Bay C • Line 3");
  const [loading, setLoading] = useState(false);

  const generateTwinParts = async (
    machineName: string,
    slug: string
  ): Promise<GeneratedPart[]> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
    if (!apiKey) return FALLBACK_PARTS(slug, machineName);

    const prompt = `
You are an industrial digital twin engineer.
Generate exactly 5 real sub-components for a "${machineName}" to render in a 3D schematic block viewer.

Respond ONLY with a valid JSON array (no markdown fences). Each object must have:
- "id": short unique string (e.g. "intake-filter")
- "partName": real component name (e.g. "Intake Air Filter")
- "partCode": short code (e.g. "FLT-01")
- "type": "warning" or "part"
- "severity": "high" or "medium"
- "details": 1 short sentence describing what it does and what to inspect
- "whatNotToDo": 1 short critical safety warning
- "lotoSteps": array of exactly 3 short LOTO safety checklist strings
- "x": integer between -90 and 90 (spread components apart so they don't overlap)
- "y": integer between -50 and 50
- "z": integer between -50 and 50
- "w": integer between 48 and 95
- "h": integer between 36 and 68
- "color": hex color string (industrial tones like "#334155", "#475569", "#0f766e", "#b45309", "#FF6B00", "#1e293b")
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
              temperature: 0.3,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!res.ok) return FALLBACK_PARTS(slug, machineName);
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return FALLBACK_PARTS(slug, machineName);

      const cleaned = rawText.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return FALLBACK_PARTS(slug, machineName);
      }

      return parsed.map((p: any, idx: number) => ({
        id: `${slug}-${p.id || idx}`,
        partName: p.partName || `Component ${idx + 1}`,
        partCode: p.partCode || `PRT-0${idx + 1}`,
        type: p.type === "warning" ? "warning" : "part",
        severity: p.severity === "high" ? "high" : "medium",
        details: p.details || "Inspect for wear, leaks, or loose fasteners.",
        whatNotToDo: p.whatNotToDo || "Do not service while energized.",
        lotoSteps:
          Array.isArray(p.lotoSteps) && p.lotoSteps.length > 0
            ? p.lotoSteps.slice(0, 3)
            : ["Power OFF unit", "Apply LOTO padlock", "Verify zero energy"],
        x: Number(p.x) || 0,
        y: Number(p.y) || 0,
        z: Number(p.z) || 0,
        w: Number(p.w) || 68,
        h: Number(p.h) || 48,
        color: p.color || "#334155",
      }));
    } catch {
      return FALLBACK_PARTS(slug, machineName);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setLoading(true);
    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18);
    const shortCode = trimmed
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);

    const generatedParts = await generateTwinParts(trimmed, slug);

    onAdd({
      id: `${slug}-${Date.now().toString().slice(-3)}`,
      name: trimmed,
      code: `${shortCode}-01`,
      location: location.trim() || "Shop Floor",
      status: "Operational",
      modelUrl: "",
      isCustom: true,
      generatedParts,
    });

    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="h-1.5 w-full hazard-stripe" />

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                <Sparkles className="h-3 w-3" /> AI 3D Twin Generator
              </span>
              <h3 className="mt-1 text-lg font-extrabold text-[#14181E]">
                Add Any Machine
              </h3>
              <p className="text-xs text-slate-500">
                Gemini AI will auto-generate its 3D schematic blocks, pins,
                warnings, and LOTO checklist.
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Machine Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Air Compressor, Welding Robot, Boiler"
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FF6B00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Floor Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Bay C • Line 3"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#FF6B00] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#e55f00] cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating 3D
                  Twin with Gemini...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Generate 3D Twin &amp; Enable AI
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};