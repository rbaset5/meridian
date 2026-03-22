import { generateText, Output } from "ai";
import { OBSERVER_MODEL } from "./models";
import { PortraitUpdateSchema, type PortraitUpdate } from "./schemas";

export async function updateObserverPortrait(
  portrait: {
    recurring_themes?: Array<{ theme: string; mention_count: number; first_seen: string; last_seen: string; trend: string }>;
    language_patterns?: Array<{ pattern: string; description: string; frequency: number }>;
    narrative_threads?: Array<{ thread: string; status: string; first_seen: string; last_seen: string }>;
    execution_pattern?: { acted_count: number; ignored_count: number; details: Array<{ text: string; made_date: string; status: string }> };
    council_frequency?: Record<string, number>;
    who_becoming?: string;
  } | null,
  newEntryConversation: Array<{ role: string; content: string }>,
  newEntryAnalysis: {
    title?: string;
    tags?: string[];
    topics?: string[];
    active_philosopher?: { name: string; insight: string };
    active_psych?: { name: string; insight: string };
    active_advisor?: { name: string; insight: string };
  }
): Promise<PortraitUpdate | null> {
  try {
    const { output } = await generateText({
      model: OBSERVER_MODEL,
      output: Output.object({ schema: PortraitUpdateSchema }),
      system: `You are the Quiet Observer for a journaling system. You maintain a longitudinal portrait updated after each entry.

Rules:
- Behavioral, not psychological. What happened, not what it means.
- Note vague language without correcting it.
- Track commitments. "I'll do X" is a commitment. Look for evidence.
- 3 sentences max for who_becoming. Don't rewrite if nothing changed.
- Update incrementally: increment theme counts, add new themes, note trends.
- Track which council voices were most active this session.`,
      prompt: `Update the portrait incrementally based on the new entry.

Current portrait state:
${JSON.stringify(portrait, null, 2)}

New entry:
${newEntryConversation.map((m) => `${m.role === "user" ? "User" : "Meridian"}: ${m.content}`).join("\n\n")}

Analysis of new entry:
- Title: ${newEntryAnalysis.title}
- Tags: ${(newEntryAnalysis.tags || []).join(", ")}
- Topics: ${(newEntryAnalysis.topics || []).join(", ")}
- Active philosopher: ${newEntryAnalysis.active_philosopher?.name} — ${newEntryAnalysis.active_philosopher?.insight}
- Active psych: ${newEntryAnalysis.active_psych?.name} — ${newEntryAnalysis.active_psych?.insight}
- Active advisor: ${newEntryAnalysis.active_advisor?.name} — ${newEntryAnalysis.active_advisor?.insight}

Return updated portrait fields only — include only fields that should change.`,
    });
    return output;
  } catch (err) {
    console.error("Observer update failed:", err);
    return null;
  }
}
