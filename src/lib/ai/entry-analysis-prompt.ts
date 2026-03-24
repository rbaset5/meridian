type EntryAnalysisPromptParams = {
  conversation: Array<{ role: string; content: string }>;
  entryType?: string;
};

export function ENTRY_PROMPT_FOR_ANALYSIS({ conversation, entryType }: EntryAnalysisPromptParams): string {
  const conversationText = conversation
    .map((m) => `${m.role === "user" ? "User" : "Meridian"}: ${m.content}`)
    .join("\n\n");

  return `Analyze this journal entry and produce a structured analysis.

Entry type: ${entryType || "session"}

Conversation:
${conversationText}

Return a JSON object with:
- title: A short, evocative title (max 6 words)
- synthesis: 1-2 sentences — what was genuinely worked through or landed in this session (not a summary, a distillation)
- carry_forward: One unresolved thread, intention, or question to bring into the next session
- tags: 2-4 emotion words that surfaced (e.g. "anxious", "hopeful", "confused", "grateful")
- topics: 1-3 subject areas (e.g. "work", "relationships", "morning routine")
- reflection: A 2-3 sentence interpretation — not a summary, but what this reveals
- key_insight: One sharp, memorable sentence
- external_quote: A relevant quote from literature, philosophy, or culture (optional)
- quote_attribution: Source of the quote (optional)
- proverb: A relevant proverb or aphorism (optional)
- proverb_attribution: Origin of the proverb (optional)
- active_philosopher: { name, insight } — one council philosopher whose lens is most relevant
- active_psych: { name, insight } — one psychology voice most relevant
- active_advisor: { name, insight } — one advisor voice most relevant

Be concise. The insight should feel sharp, not obvious.`;
}
