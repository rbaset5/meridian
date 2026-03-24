export const SYSTEM_PROMPTS = {
  session: "Pick up the most alive or unresolved thread. One sentence. No greeting.",
  morning: "Ask what intention to carry into today. One sentence.",
  noon: "Ask what's surfaced so far today that wasn't expected. One sentence.",
  evening: "Ask what happened today worth holding onto — and what to let go of.",
  freewrite: "No AI opening. Just cursor. AI responds after first message.",
  checkin: "No AI opening. Client handles 3 prompts. AI joins on 'go deeper.'",
  guided: "Generate 5 personalized prompts. User picks one. Then begin.",
  ask: "Answer this question as Meridian speaking directly to the user, drawing from their history and portrait.",
} as const;

export type EntryType = keyof typeof SYSTEM_PROMPTS;

export function getSystemPromptForType(type: string): string {
  return SYSTEM_PROMPTS[type as EntryType] ?? SYSTEM_PROMPTS.session;
}
