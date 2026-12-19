import React, { useState } from "react";
import { Plus, X, Sparkles, Loader2 } from "lucide-react";

export interface DynamicMachine {
  id: string;
  name: string;
  code: string;
  location: string;
  status: string;
  modelUrl: string;
  isCustom?: boolean;
}

interface AddMachineModalProps {
  onAdd: (machine: DynamicMachine) => void;
  onClose: () => void;
}

export const AddMachineModal: React.FC<AddMachineModalProps> = ({
  onAdd,
  onClose,
}) => {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("Bay C • Line 3");
  const [loading, setLoading] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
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

    // Small delay for smooth UI feedback; Gemini will reason live for this machine in AI Troubleshoot
    setTimeout(() => {
      onAdd({
        id: `${slug}-${Date.now().toString().slice(-3)}`,
        name: trimmed,
        code: `${shortCode}-01`,
        location: location.trim() || "Shop Floor",
        status: "Operational",
        modelUrl: "/models/cnc-lathe.glb", // Reuses base 3D shell until a custom .glb is uploaded
        isCustom: true,
      });
      setLoading(false);
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="h-1.5 w-full hazard-stripe" />

        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
                <Sparkles className="h-3 w-3" /> Universal Twin Onboarding
              </span>
              <h3 className="mt-1 text-lg font-extrabold text-[#14181E]">
                Add Any Machine
              </h3>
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
                placeholder="e.g., Air Compressor, Welding Robot, Lathe"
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
                  <Loader2 className="h-4 w-4 animate-spin" /> Creating Twin...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Add Machine &amp; Enable AI
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};