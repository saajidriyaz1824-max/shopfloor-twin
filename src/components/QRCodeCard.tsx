import React from "react";
import { QrCode, Printer, Link as LinkIcon, Check } from "lucide-react";

interface QRCodeCardProps {
  machineId: string;
  machineName: string;
  machineCode: string;
  location: string;
}

export const QRCodeCard: React.FC<QRCodeCardProps> = ({
  machineId,
  machineName,
  machineCode,
  location,
}) => {
  const [copied, setCopied] = React.useState(false);

  const deepLink = `${window.location.origin}/?machine=${encodeURIComponent(
    machineId
  )}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(
    deepLink
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(deepLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      alert("Could not copy link. Copy manually: " + deepLink);
    }
  };

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=420,height=540");
    if (!win) {
      alert("Please allow pop-ups in your browser to print the QR sticker.");
      return;
    }

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>QR Sticker — ${machineCode}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              background: #fff;
            }
            .sticker {
              width: 300px;
              border: 3px solid #14181E;
              border-radius: 16px;
              overflow: hidden;
              text-align: center;
            }
            .bar {
              height: 10px;
              background: repeating-linear-gradient(
                -45deg,
                #FF6B00,
                #FF6B00 10px,
                #14181E 10px,
                #14181E 20px
              );
            }
            .body { padding: 20px; }
            .code {
              display: inline-block;
              background: #14181E;
              color: #fff;
              font-family: monospace;
              font-weight: 800;
              font-size: 13px;
              padding: 4px 10px;
              border-radius: 6px;
              letter-spacing: 0.06em;
            }
            h2 { margin: 10px 0 4px; font-size: 18px; color: #14181E; }
            p { margin: 0 0 14px; font-size: 11px; color: #64748b; text-transform: uppercase; }
            img { width: 200px; height: 200px; border: 1px solid #e2e8f0; border-radius: 10px; }
            .foot { margin-top: 12px; font-size: 10px; font-weight: 700; color: #FF6B00; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="sticker">
            <div class="bar"></div>
            <div class="body">
              <span class="code">${machineCode}</span>
              <h2>${machineName}</h2>
              <p>${location}</p>
              <img src="${qrUrl}" alt="QR Code for ${machineName}" />
              <div class="foot">Scan for 3D SOP &amp; AI Troubleshooting</div>
            </div>
          </div>
          <script>
            window.onload = function () {
              setTimeout(function () { window.print(); }, 250);
            };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full hazard-stripe" />
      <div className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={qrUrl}
            alt={`QR Code for ${machineName}`}
            className="h-24 w-24 rounded-xl border border-slate-200 bg-white p-1 shadow-sm shrink-0"
          />
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6B00]/12 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FF6B00]">
              <QrCode className="h-3 w-3" /> Machine QR Sticker
            </span>
            <h4 className="text-sm font-extrabold text-[#14181E]">
              {machineName} ({machineCode})
            </h4>
            <p className="text-xs text-slate-600 max-w-xs">
              Scan this code from your phone to jump straight into this
              machine&apos;s 3D SOP and LOTO view.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#14181E] hover:bg-slate-100 cursor-pointer transition"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <LinkIcon className="h-3.5 w-3.5" />
                Copy Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14181E] px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer transition"
          >
            <Printer className="h-3.5 w-3.5 text-[#FF6B00]" />
            Print Sticker
          </button>
        </div>
      </div>
    </div>
  );
};