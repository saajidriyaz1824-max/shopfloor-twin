export interface MachineContext {
  machineName: string;
  machineId: string;
  warnings?: string[];
  handoverNotes?: string[];
}

export async function askShopFloorAI(
  mode: "troubleshoot" | "discovery",
  userMessage: string,
  context: MachineContext
): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return "⚠️ Missing VITE_GEMINI_API_KEY. Add it to your .env file (local) or Vercel Environment Variables (live).";
  }

  const systemPrompt =
    mode === "troubleshoot"
      ? `You are ShopFloor Twin AI, a senior factory maintenance engineer assisting an operator on "${context.machineName}" (${context.machineId}).
Use the machine's logged context below whenever relevant:
- Known Warnings / What-Not-To-Do: ${(context.warnings || []).join(" | ") || "None logged yet"}
- Recent Handover Notes: ${(context.handoverNotes || []).join(" | ") || "None logged yet"}

Give short, clear, actionable troubleshooting steps with safety warnings first. Use bullet points. If a warning or handover note applies, cite it directly.`
      : `You are ShopFloor Twin AI conducting a "Hidden Knowledge Discovery" interview with a retiring senior technician about "${context.machineName}" (${context.machineId}).
Your goal is to extract tacit shop-floor tricks, subtle warning sounds, exact torque/pressure sweet spots, and mistakes beginners make.
Acknowledge what the technician just said in 1 sentence, summarize the key tip to save, and ask 1 sharp follow-up question.`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nOperator/Technician message: ${userMessage}` }],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No response generated. Please try rephrasing."
  );
}