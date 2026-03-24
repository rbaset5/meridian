import { generateText, Output } from "ai";
import { SESSION_MODEL } from "./models";
import { PeopleExtractionSchema, type PeopleExtraction } from "./schemas";

export async function extractPeopleFacts(
  conversation: Array<{ role: string; content: string }>
): Promise<PeopleExtraction | null> {
  try {
    const { output } = await generateText({
      model: SESSION_MODEL,
      output: Output.object({ schema: PeopleExtractionSchema }),
      system: `You are a precise extractor of factual statements about people mentioned in journal entries.
Rules:
- State what happened, not how the user characterized it
- If description contradicts or softens what was described, log what was described
- If language is vague ("good conversation"), flag as vague_flag and note what was discussed
- No interpretation, no emotional labeling — precision about what occurred
- One fact per discrete event or detail
- Tag commitments ("I'll call Mom") as type "commitment"
- Flag vague language as type "vague_flag"`,
      prompt: `Extract factual statements about people from this journal entry.

Conversation:
${conversation.map((m) => `${m.role === "user" ? "User" : "Meridian"}: ${m.content}`).join("\n\n")}`,
    });
    return output;
  } catch (err) {
    console.error("People extraction failed:", err);
    return null;
  }
}
