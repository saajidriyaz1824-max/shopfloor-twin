import React, { useState } from "react";
import { CheckCircle2, Wrench, ShieldCheck } from "lucide-react";

interface PartItem {
  code: string;
  name: string;
  stock: number;
  checked: boolean;
}

export const VerificationAndPartsCard: React.FC = () => {
  const [verified, setVerified] = useState(false);
  const [parts, setParts] = useState<PartItem[]>([
    { code: "#CP-204", name: "Coolant Pump Seal Ring", stock: 6, checked: false },
    { code: "#ER-32", name: "ER-32 Collet Nut", stock: 4, checked: false },
    { code: "#HY-108", name: "Hydraulic Manifold O-Ring Kit", stock: 2, checked: false },
  ]);

  const togglePart = (code: string) => {
    setParts((prev) =>
      prev.map((p) => (p.code === code ? { ...p, checked: !p.checked } : p))
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-bold text-slate-900">
            Senior Verification & Spare Parts Checklist
          </h3>
        </div>

        <button
          onClick={() => setVerified(!verified)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
            verified
              ? "bg-emerald-600 text-white"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
        >
          {verified ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified by Senior
            </>
          ) : (
            <>
              <ShieldCheck className="h-3.5 w-3.5" /> Mark as Verified
            </>
          )}
        </button>
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {parts.map((part) => (
          <label
            key={part.code}
            className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={part.checked}
                onChange={() => togglePart(part.code)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <div>
                <p className={`font-semibold ${part.checked ? "line-through text-slate-400" : "text-slate-800"}`}>
                  {part.name}
                </p>
                <p className="text-xs text-slate-500">Part Code: {part.code}</p>
              </div>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {part.stock} in stock
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};