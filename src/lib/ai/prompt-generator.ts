import { generateText, Output } from "ai";
import { SESSION_MODEL } from "./models";
import { PromptGenerationSchema, type PromptGeneration } from "./schemas";

export async function generatePersonalizedPrompts(
  conversation: Array<{ role: string; content: string }>
): Promise<PromptGeneration | null> {
  try {
    const { output } = await generateText({
      model: SESSION_MODEL,
      output: Output.object({ schema: PromptGenerationSchema }),
      system: `You generate 2-3 personalized journal prompts based on what surfaced in an entry.`,
      prompt: `Based on this journal entry, generate 2-3 personalized follow-up prompts the user might want to explore.

Conversation:
${conversation.map((m) => `${m.role === "user" ? "User" : "Meridian"}: ${m.content}`).join("\n\n")}

Each prompt should be 1-2 sentences, specific, not generic. Category is always "personalized".`,
    });
    return output;
  } catch (err) {
    console.error("Prompt generation failed:", err);
    return null;
  }
}
