import React, { useState } from "react";
import { Bot, Send, Sparkles, CheckCircle2 } from "lucide-react";

interface Message {
  role: "ai" | "user";
  text: string;
}

const INTERVIEW_QUESTIONS = [
  "Before you hand over this machine, what's the **#1 weird sound, vibration, or warning sign** that shows up right before it jams or fails?",
  "Got it! When that happens, what is the **first quick trick or adjustment** you do that isn't written in the official manual?",
  "Great tip. Is there a **common mistake** new operators make on this machine that you always warn them to avoid?",
  "Thanks! I've extracted your unwritten knowledge into a structured handover card below. Ready to save it to the machine timeline?",
];

export const KnowledgeDiscoveryChat: React.FC<{ machineName?: string }> = ({
  machineName = "CNC Milling Machine — Haas VF-2",
}) => {
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [saved, setSaved] = useState(false);
  const [capturedTips, setCapturedTips] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: `Hi! I'm capturing expert knowledge for **${machineName}**. ${INTERVIEW_QUESTIONS[0]}`,
    },
  ]);

  const handleSend = () => {
    if (!input.trim() || saved) return;

    const userText = input.trim();
    const nextStep = step + 1;

    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setCapturedTips((prev) => [...prev, userText]);
    setInput("");
    setStep(nextStep);

    setTimeout(() => {
      if (nextStep < INTERVIEW_QUESTIONS.length) {
        setMessages((prev) => [
          ...prev,
          { role: "ai", text: INTERVIEW_QUESTIONS[nextStep] },
        ]);
      }
    }, 450);
  };

  return (
    <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-900 px-5 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-amber-400" />
          <div>
            <h3 className="font-bold text-sm sm:text-base">
              AI Hidden Knowledge Discovery Interview
            </h3>
            <p className="text-xs text-slate-300">
              Extracting undocumented tips for {machineName}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-300">
          Step {Math.min(step + 1, 3)} / 3
        </span>
      </div>

      {/* Chat Area */}
      <div className="h-80 overflow-y-auto p-4 space-y-3 bg-slate-50">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                m.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-800 border border-slate-200"
              }`}
            >
              {m.role === "ai" && (
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                  <Bot className="h-3.5 w-3.5" /> ShopFloor AI Interviewer
                </div>
              )}
              <p dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />
            </div>
          </div>
        ))}
      </div>

      {/* Extracted Summary Card */}
      {capturedTips.length >= 3 && (
        <div className="mx-4 my-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="font-bold text-emerald-900">
              Extracted Expert Knowledge Card
            </p>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Saved to Timeline
              </span>
            )}
          </div>
          <ul className="space-y-1 text-emerald-800 text-xs">
            <li>• <strong>Early Warning Sign:</strong> {capturedTips[0]}</li>
            <li>• <strong>Unwritten Fix:</strong> {capturedTips[1]}</li>
            <li>• <strong>Mistake to Avoid:</strong> {capturedTips[2]}</li>
          </ul>
          {!saved && (
            <button
              onClick={() => setSaved(true)}
              className="mt-3 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              Save & Send for Senior Verification
            </button>
          )}
        </div>
      )}

      {/* Input */}
      <div className="flex items-center gap-2 border-t border-slate-200 p-3 bg-white">
        <input
          type="text"
          value={input}
          disabled={step >= 3 || saved}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={
            step >= 3
              ? "Interview complete! Save the card above."
              : "Type your experience here..."
          }
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
        />
        <button
          onClick={handleSend}
          disabled={step >= 3 || !input.trim()}
          className="rounded-xl bg-blue-600 p-2.5 text-white hover:bg-blue-700 disabled:bg-slate-300 cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};