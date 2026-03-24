import { z } from "zod";

export const EntryAnalysisSchema = z.object({
  title: z.string(),
  synthesis: z.string(), // 1-2 sentence summary of what was worked through
  carry_forward: z.string(), // single unresolved thread or intention for next session
  tags: z.array(z.string()),
  topics: z.array(z.string()),
  reflection: z.string(),
  key_insight: z.string(),
  external_quote: z.string().optional(),
  quote_attribution: z.string().optional(),
  proverb: z.string().optional(),
  proverb_attribution: z.string().optional(),
  active_philosopher: z
    .object({ name: z.string(), insight: z.string() })
    .optional(),
  active_psych: z.object({ name: z.string(), insight: z.string() }).optional(),
  active_advisor: z.object({ name: z.string(), insight: z.string() }).optional(),
});

export const PeopleExtractionSchema = z.object({
  people: z.array(
    z.object({
      name: z.string(),
      relationship: z.string().optional(),
      facts: z.array(
        z.object({
          fact: z.string(),
          fact_type: z.enum(["event", "detail", "commitment", "vague_flag"]),
        })
      ),
    })
  ),
});

export const PromptGenerationSchema = z.object({
  prompts: z.array(
    z.object({
      text: z.string(),
      category: z.string(),
    })
  ),
});

export const PortraitUpdateSchema = z.object({
  recurring_themes: z
    .array(
      z.object({
        theme: z.string(),
        mention_count: z.number(),
        first_seen: z.string(),
        last_seen: z.string(),
        trend: z.enum(["rising", "stable", "declining"]),
      })
    )
    .optional(),
  language_patterns: z
    .array(z.object({ pattern: z.string(), description: z.string(), frequency: z.number() }))
    .optional(),
  narrative_threads: z
    .array(
      z.object({
        thread: z.string(),
        status: z.enum(["active", "shifting", "resolved"]),
        first_seen: z.string(),
        last_seen: z.string(),
      })
    )
    .optional(),
  execution_pattern: z
    .object({
      acted_count: z.number(),
      ignored_count: z.number(),
      details: z.array(
        z.object({ text: z.string(), made_date: z.string(), status: z.enum(["acted", "ignored"]) })
      ),
    })
    .optional(),
  council_frequency: z.record(z.number()).optional(),
  who_becoming: z.string().optional(),
});

export const ConnectionSchema = z.object({
  connections: z.array(
    z.object({
      pattern: z.string(),
      insight: z.string(),
      surprise_score: z.number().min(1).max(10),
      entry_indices: z.array(z.number()),
    })
  ),
});

export type EntryAnalysis = z.infer<typeof EntryAnalysisSchema>;
export type PeopleExtraction = z.infer<typeof PeopleExtractionSchema>;
export type PromptGeneration = z.infer<typeof PromptGenerationSchema>;
export type PortraitUpdate = z.infer<typeof PortraitUpdateSchema>;
