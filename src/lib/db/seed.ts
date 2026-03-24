import { db } from "./index";
import { portrait, stats } from "./schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Insert portrait singleton (id=1)
  await db
    .insert(portrait)
    .values({
      id: 1,
      recurring_themes: [],
      language_patterns: [],
      narrative_threads: [],
      execution_pattern: { acted_count: 0, ignored_count: 0, details: [] },
      council_frequency: {},
      who_becoming: "",
    })
    .onConflictDoNothing();

  // Insert stats singleton (id=1)
  await db
    .insert(stats)
    .values({
      id: 1,
      total_entries: 0,
      total_words: 0,
      streak_current: 0,
      streak_longest: 0,
    })
    .onConflictDoNothing();

  console.log("✅ Seeded portrait and stats singletons.");
}

seed().catch(console.error);
