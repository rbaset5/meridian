import { generateText, Output } from "ai";
import { OBSERVER_MODEL } from "./models";
import { ConnectionSchema } from "./schemas";
import { bus } from "@/lib/events";
import {
  getEntryById,
  getRecentEntries,
  insertConnection,
  getConnections,
} from "@/lib/db/queries";

// ── Step 6: Connector — surfaces hidden cross-entry relationships ────────────

bus.on("portrait:updated", async ({ entryId, analysis }) => {
  try {
    const currentEntry = await getEntryById(entryId);
    if (!currentEntry) return;

    // Get last 10 closed entries (excluding current) for cross-referencing
    const recentEntries = await getRecentEntries(11);
    const pastEntries = recentEntries
      .filter((e) => e.id !== entryId && e.state === "closed")
      .slice(0, 10);

    if (pastEntries.length < 2) {
      // Not enough history to find connections
      return;
    }

    // Get existing connections to avoid re-surfacing
    const existing = await getConnections();
    const existingPatterns = existing.map((c) => c.pattern.toLowerCase());

    const analysisData = analysis as {
      title?: string;
      tags?: string[];
      topics?: string[];
      synthesis?: string;
    } | null;

    const entrySummaries = pastEntries.map((e, i) => ({
      index: i,
      id: e.id,
      title: e.title ?? "(untitled)",
      tags: (e.tags ?? []).join(", "),
      topics: (e.topics ?? []).join(", "),
      synthesis: e.synthesis ?? "",
      date: e.created_at ? new Date(e.created_at).toLocaleDateString() : "unknown",
    }));

    const { output } = await generateText({
      model: OBSERVER_MODEL,
      output: Output.object({ schema: ConnectionSchema }),
      system: `You are the Connector for a journaling system. Your job is to discover surprising, non-obvious relationships between journal entries.

Rules:
- Look for hidden patterns: recurring co-occurrences, emotional triggers, timing patterns, people who appear in similar contexts.
- A good connection sounds like: "You mention your brother every time you write about work deadlines" or "Your energy dips appear 2-3 days after making a major commitment."
- Surprise score 1-3: weak or obvious connection. 4-6: interesting pattern. 7-10: genuinely surprising insight.
- Only surface connections with surprise_score >= 5. Skip obvious ones.
- Return 0-3 connections per run. Quality over quantity. Return empty array if nothing surprising.
- entry_indices refer to the past entries array (0-indexed).`,
      prompt: `Find non-obvious connections between this new entry and the user's history.

Current entry:
- Title: ${analysisData?.title ?? currentEntry.title ?? "(untitled)"}
- Tags: ${(analysisData?.tags ?? currentEntry.tags ?? []).join(", ")}
- Topics: ${(analysisData?.topics ?? currentEntry.topics ?? []).join(", ")}
- Synthesis: ${analysisData?.synthesis ?? currentEntry.synthesis ?? ""}

Past entries:
${entrySummaries.map((e) => `[${e.index}] ${e.date} — "${e.title}" (tags: ${e.tags}) — ${e.synthesis}`).join("\n")}

Already known patterns (do not repeat):
${existingPatterns.join("; ") || "(none yet)"}

Return connections as JSON. If nothing surprising, return { "connections": [] }.`,
    });

    if (!output?.connections?.length) return;

    let savedCount = 0;
    for (const conn of output.connections) {
      if (conn.surprise_score < 5) continue;

      // Resolve entry indices to real IDs
      const involvedIds = [
        entryId,
        ...conn.entry_indices
          .filter((i) => i >= 0 && i < entrySummaries.length)
          .map((i) => entrySummaries[i].id),
      ];

      await insertConnection({
        pattern: conn.pattern,
        insight: conn.insight,
        surprise_score: conn.surprise_score,
        entries_involved: involvedIds,
      });
      savedCount++;
    }

    if (savedCount > 0) {
      await bus.emit("connections:found", { entryId, count: savedCount });
    }
  } catch (err) {
    console.error("Connector failed:", err);
  }
});
