import { generateText, Output } from "ai";
import { SESSION_MODEL } from "./models";
import { ENTRY_PROMPT_FOR_ANALYSIS } from "./entry-analysis-prompt";
import { EntryAnalysisSchema, type EntryAnalysis } from "./schemas";

export async function analyzeEntry(
  conversation: Array<{ role: string; content: string }>,
  entryType?: string
): Promise<EntryAnalysis | null> {
  try {
    const { output } = await generateText({
      model: SESSION_MODEL,
      output: Output.object({ schema: EntryAnalysisSchema }),
      system: `You are an expert at analyzing journal entries. Generate a structured analysis.`,
      prompt: ENTRY_PROMPT_FOR_ANALYSIS({ conversation, entryType }),
    });
    return output;
  } catch (err) {
    console.error("Entry analysis failed:", err);
    return null;
  }
}
