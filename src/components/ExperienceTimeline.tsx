import React from "react";
import {
  History,
  Trash2,
  Video,
  FileDown,
  ShieldCheck,
  Clock,
  User,
} from "lucide-react";
import type { HandoverEntry } from "./HandoverForm";

interface ExperienceTimelineProps {
  entries: HandoverEntry[];
  onDeleteEntry: (id: string) => void;
}

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({
  entries,
  onDeleteEntry,
}) => {
  const handleExportPdf = () => {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      alert("Please allow pop-ups in your browser to export the PDF report.");
      return;
    }

    const generatedAt = new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    const rowsHtml = entries
      .map((entry) => {
        const isLoto = entry.operator.toLowerCase().includes("loto");
        return `
          <tr>
            <td>${entry.timestamp}</td>
            <td>
              <strong>${entry.operator}</strong>
              ${isLoto ? '<span class="badge-loto">LOTO VERIFIED</span>' : ""}
            </td>
            <td>${entry.shift}</td>
            <td>${entry.summary}</td>
          </tr>
        `;
      })
      .join("");

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>ShopFloor Twin — Shift Handover Report</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #14181E;
              margin: 32px;
              line-height: 1.45;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 4px solid #FF6B00;
              padding-bottom: 12px;
              margin-bottom: 20px;
            }
            .brand { font-size: 20px; font-weight: 800; }
            .sub { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; }
            .meta { text-align: right; font-size: 11px; color: #475569; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
            th {
              background: #14181E;
              color: #fff;
              text-align: left;
              padding: 8px 10px;
              font-size: 11px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            td {
              border-bottom: 1px solid #cbd5e1;
              padding: 9px 10px;
              vertical-align: top;
            }
            tr:nth-child(even) td { background: #f8fafc; }
            .badge-loto {
              display: inline-block;
              margin-left: 6px;
              background: #d1fae5;
              color: #065f46;
              font-size: 9px;
              font-weight: 700;
              padding: 2px 6px;
              border-radius: 999px;
            }
            .footer {
              margin-top: 28px;
              font-size: 10px;
              color: #64748b;
              border-top: 1px solid #e2e8f0;
              padding-top: 10px;
              display: flex;
              justify-content: space-between;
            }
            @media print {
              body { margin: 16px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">ShopFloor Twin</div>
              <div class="sub">Shift Handover &amp; LOTO Safety Log Report</div>
            </div>
            <div class="meta">
              <div><strong>Generated:</strong> ${generatedAt}</div>
              <div><strong>Total Entries:</strong> ${entries.length}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 19%">Timestamp</th>
                <th style="width: 22%">Operator / Source</th>
                <th style="width: 13%">Shift</th>
                <th style="width: 46%">Summary &amp; Action Taken</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            <span>ShopFloor Twin • Industrial Safety Console</span>
            <span>Team BraveBricks • IdeateX 2026–27</span>
          </div>

          <script>
            window.onload = function () {
              window.print();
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

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#14181E]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#14181E]">
              <History className="h-3 w-3 text-[#FF6B00]" /> Audit &amp;
              Handover Memory
            </span>
            <h3 className="text-lg font-bold text-[#14181E]">
              Experience Timeline
            </h3>
            <p className="text-xs text-slate-600">
              Chronological record of shift fixes, video notes, and LOTO
              sign-offs.
            </p>
          </div>

          <button
            type="button"
            disabled={entries.length === 0}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14181E] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
          >
            <FileDown className="h-4 w-4 text-[#FF6B00]" />
            Export PDF Report
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-600">
            No handover entries or LOTO sign-offs logged for this machine yet.
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => {
              const isLoto = entry.operator.toLowerCase().includes("loto");
              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl border p-4 bg-white/90 shadow-sm space-y-2 ${
                    isLoto ? "border-emerald-200" : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isLoto
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#FF6B00]/12 text-[#FF6B00]"
                        }`}
                      >
                        {isLoto ? (
                          <ShieldCheck className="h-3.5 w-3.5" />
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                        {entry.operator}
                      </span>

                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {entry.shift}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <Clock className="h-3 w-3" />
                        {entry.timestamp}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      title="Delete entry"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-sm text-[#14181E] leading-relaxed whitespace-pre-wrap">
                    {entry.summary}
                  </p>

                  {entry.videoUrl && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 space-y-1">
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF6B00]">
                        <Video className="h-3.5 w-3.5" /> Attached Demo Clip
                      </div>
                      <video
                        src={entry.videoUrl}
                        controls
                        className="w-full max-h-60 rounded-lg bg-black"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};