export interface ShopFloorContext {
  machineId?: string;
  machineName?: string;
  pastFixes?: string;
}

export async function askShopFloorAI(
  mode: "troubleshoot" | "discovery",
  userMessage: string,
  context?: ShopFloorContext
): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing VITE_GEMINI_API_KEY. Add it in your .env file and Vercel Environment Variables."
    );
  }

  const machineName = context?.machineName || "this machine";
  const pastFixesBlock = context?.pastFixes
    ? `\nPast operator handover logs and fixes for this machine:\n${context.pastFixes}\nIf the operator's issue matches any past log above, cite the operator's name, shift/date, and exact fix first.`
    : "";

  const prompt =
    mode === "troubleshoot"
      ? `You are a safety-first industrial shop-floor troubleshooting assistant for ${machineName}.
${pastFixesBlock}

Operator question: ${userMessage}

Reply concisely with a safety warning first if needed, then clear numbered check/fix steps.`
      : `You are interviewing a senior technician for ${machineName} to capture hidden shop-floor knowledge.
Technician tip: ${userMessage}

Briefly acknowledge the tip, summarize the key takeaway to save for future operators, and ask one sharp follow-up question.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No response received from Gemini."
  );
}