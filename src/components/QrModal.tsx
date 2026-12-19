import React from "react";
import { X, QrCode, ExternalLink, Copy, Check } from "lucide-react";
import { MACHINE_HOTSPOTS } from "../data/hotspots";

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  machineId: string;
  onJumpToPin: (machineId: string, pinId: string) => void;
}

export const QrModal: React.FC<QrModalProps> = ({
  isOpen,
  onClose,
  machineId,
  onJumpToPin,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const baseUrl = window.location.origin;
  const pins = MACHINE_HOTSPOTS.filter((h) => h.machineId === machineId);

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#FF6B00]" />
            <div>
              <h2 className="text-base font-extrabold text-[#14181E]">
                Machine QR Stickers & Deep Links
              </h2>
              <p className="text-xs text-slate-500">
                Scan any code with a phone camera to jump straight to that 3D part.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pins.map((pin) => {
            const deepLink = `${baseUrl}/?machine=${pin.machineId}&pin=${pin.id}`;
            const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
              deepLink
            )}`;

            return (
              <div
                key={pin.id}
                className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-center"
              >
                <img
                  src={qrSrc}
                  alt={`QR code for ${pin.partName}`}
                  className="h-32 w-32 rounded-lg border border-slate-200 bg-white p-1.5"
                />
                <span className="mt-2.5 text-[10px] font-bold uppercase tracking-wider text-[#FF6B00]">
                  {pin.partCode}
                </span>
                <h3 className="text-sm font-bold text-[#14181E]">
                  {pin.partName}
                </h3>

                <div className="mt-3 flex w-full gap-2">
                  <button
                    onClick={() => {
                      onJumpToPin(pin.machineId, pin.id);
                      onClose();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#14181E] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Test Link
                  </button>
                  <button
                    onClick={() => handleCopy(pin.id, deepLink)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {copiedId === pin.id ? (
                      <Check className="h-3 w-3 text-green-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedId === pin.id ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};