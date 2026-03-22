import { analyzeEntry } from "./entry-analysis";
import { extractPeopleFacts } from "./fact-extractor";
import { generatePersonalizedPrompts } from "./prompt-generator";
import { updateObserverPortrait } from "./observer-prompt";
import { updateEntryStats } from "./stats";
import {
  getEntryById,
  getPortrait,
  updateEntryAnalysis,
  upsertPerson,
  insertFact,
  incrementPersonMention,
  insertPrompt,
  updatePortrait,
} from "@/lib/db/queries";
import { bus } from "@/lib/events";

// ─── Register pipeline stages as event handlers ─────────────────────────────

bus.on("entry:closed", async ({ entryId }) => {
  try {
    const entry = await getEntryById(entryId);
    if (!entry) {
      console.error("Pipeline: entry not found", entryId);
      return;
    }

    const conversation = (entry.conversation as Array<{ role: string; content: string }>) ?? [];
    const entryType = entry.entry_type;
    const wordCount = entry.word_count ?? 0;
    const createdAt = entry.created_at;

    // ── Phase 1: Parallel analysis (Steps 1-3) ───────────────────────────────
    const [analysisResult, peopleResult, promptsResult] = await Promise.all([
      analyzeEntry(conversation, entryType),
      extractPeopleFacts(conversation),
      generatePersonalizedPrompts(conversation),
    ]);

    // Step 1: Save entry analysis
    if (analysisResult) {
      await updateEntryAnalysis(entryId, {
        title: analysisResult.title,
        synthesis: analysisResult.synthesis,
        carry_forward: analysisResult.carry_forward,
        llm_reflection: analysisResult.reflection,
        external_quote: analysisResult.external_quote,
        quote_attribution: analysisResult.quote_attribution,
        proverb: analysisResult.proverb,
        proverb_attribution: analysisResult.proverb_attribution,
        tags: analysisResult.tags,
        topics: analysisResult.topics,
        active_philosopher: analysisResult.active_philosopher,
        active_psych: analysisResult.active_psych,
        active_advisor: analysisResult.active_advisor,
      });
    }

    // Step 2: Save people and facts
    if (peopleResult?.people) {
      for (const person of peopleResult.people) {
        try {
          const dbPerson = await upsertPerson({
            name: person.name,
            relationship: person.relationship,
          });
          if (dbPerson) {
            await incrementPersonMention(dbPerson.id);
            for (const fact of person.facts) {
              await insertFact({
                person_id: dbPerson.id,
                entry_id: entryId,
                fact: fact.fact,
                fact_type: fact.fact_type,
              });
            }
          }
        } catch (err) {
          console.error(`Failed to upsert person ${person.name}:`, err);
        }
      }
    }

    // Step 3: Save personalized prompts
    if (promptsResult?.prompts) {
      for (const prompt of promptsResult.prompts) {
        try {
          await insertPrompt({
            text: prompt.text,
            category: "personalized",
            source: "observer",
          });
        } catch (err) {
          console.error("Failed to insert prompt:", err);
        }
      }
    }

    // Signal phase 1 complete → triggers portrait update
    await bus.emit("analysis:complete", {
      entryId,
      analysis: analysisResult,
      people: peopleResult,
      prompts: promptsResult,
    });

    // ── Phase 2: Stats (inline, no AI) ────────────────────────────────────────
    await updateEntryStats(entryId, wordCount, createdAt ? new Date(createdAt) : new Date());
  } catch (err) {
    console.error("Pipeline failed:", err);
  }
});

// ── Step 4: Portrait update (sequential, waits for analysis) ─────────────────

bus.on("analysis:complete", async ({ entryId, analysis }) => {
  try {
    const entry = await getEntryById(entryId);
    if (!entry) return;

    const conversation = (entry.conversation as Array<{ role: string; content: string }>) ?? [];
    const analysisResult = analysis as {
      title?: string;
      tags?: string[];
      topics?: string[];
      active_philosopher?: { name: string; insight: string };
      active_psych?: { name: string; insight: string };
      active_advisor?: { name: string; insight: string };
    } | null;

    const portrait = await getPortrait();
    const portraitUpdate = await updateObserverPortrait(
      portrait as any,
      conversation,
      {
        title: analysisResult?.title,
        tags: analysisResult?.tags,
        topics: analysisResult?.topics,
        active_philosopher: analysisResult?.active_philosopher,
        active_psych: analysisResult?.active_psych,
        active_advisor: analysisResult?.active_advisor,
      }
    );

    if (portraitUpdate) {
      await updatePortrait(portraitUpdate as any);
    }

    // Signal portrait done → triggers connector
    await bus.emit("portrait:updated", { entryId, analysis });
  } catch (err) {
    console.error("Portrait update failed:", err);
  }
});
