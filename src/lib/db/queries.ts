import { db } from "./index";
import { entries, messages, portrait, stats, people, people_facts, prompts, goals, connections } from "./schema";
import { eq, desc, and, sql } from "drizzle-orm";

// ─── Entry queries ────────────────────────────────────────────────────────────

export async function getActiveEntry() {
  const [entry] = await db
    .select()
    .from(entries)
    .where(eq(entries.state, "active"))
    .orderBy(desc(entries.created_at))
    .limit(1);
  return entry ?? null;
}

export async function getRecentEntries(limit = 20) {
  return db
    .select()
    .from(entries)
    .orderBy(desc(entries.created_at))
    .limit(limit);
}

export async function getEntryById(id: string) {
  const [entry] = await db.select().from(entries).where(eq(entries.id, id));
  return entry ?? null;
}

export async function createEntry(type: string) {
  const [entry] = await db
    .insert(entries)
    .values({
      entry_type: type,
      state: "active",
      conversation: [],
      exchange_count: 0,
      word_count: 0,
    })
    .returning();
  return entry;
}

export async function getAllClosedEntries() {
  return db
    .select()
    .from(entries)
    .where(eq(entries.state, "closed"))
    .orderBy(desc(entries.created_at));
}

export async function updateEntryConversation(
  id: string,
  conversation: Array<{ role: string; content: string }>,
  exchangeCount: number,
  wordCount: number
) {
  await db
    .update(entries)
    .set({
      conversation,
      exchange_count: exchangeCount,
      word_count: wordCount,
      updated_at: new Date(),
    })
    .where(eq(entries.id, id));
}

export async function updateEntryState(id: string, state: string) {
  await db.update(entries).set({ state, updated_at: new Date() }).where(eq(entries.id, id));
}

export async function updateEntryAnalysis(
  id: string,
  data: {
    synthesis?: string;
    carry_forward?: string;
    title?: string;
    llm_reflection?: string;
    external_quote?: string;
    quote_attribution?: string;
    proverb?: string;
    proverb_attribution?: string;
    tags?: string[];
    topics?: string[];
    active_philosopher?: { name: string; insight: string };
    active_psych?: { name: string; insight: string };
    active_advisor?: { name: string; insight: string };
  }
) {
  await db.update(entries).set({ ...data, updated_at: new Date() }).where(eq(entries.id, id));
}

// ─── Message queries ───────────────────────────────────────────────────────────

export async function saveMessage(entryId: string, role: string, content: string, sequence: number) {
  await db.insert(messages).values({ entry_id: entryId, role, content, sequence });
}

// ─── Portrait queries ─────────────────────────────────────────────────────────

export async function getPortrait() {
  const [row] = await db.select().from(portrait).where(eq(portrait.id, 1));
  return row ?? null;
}

export async function updatePortrait(data: Partial<typeof portrait.$inferInsert>) {
  await db.update(portrait).set({ ...data, updated_at: new Date() }).where(eq(portrait.id, 1));
}

export async function replacePortrait(data: typeof portrait.$inferInsert) {
  await db.update(portrait).set({ ...data, updated_at: new Date() }).where(eq(portrait.id, 1));
}

// ─── Stats queries ────────────────────────────────────────────────────────────

export async function getStats() {
  const [row] = await db.select().from(stats).where(eq(stats.id, 1));
  return row ?? null;
}

export async function updateStats(data: Partial<{
  total_entries: number;
  total_words: number;
  streak_current: number;
  streak_longest: number;
  last_entry_date: string;
}>) {
  await db.update(stats).set({ ...data, updated_at: new Date() }).where(eq(stats.id, 1));
}

// ─── People queries ────────────────────────────────────────────────────────────

export async function upsertPerson(data: { name: string; relationship?: string }) {
  const existing = await db.select().from(people).where(eq(people.name, data.name));
  if (existing.length > 0) {
    const [updated] = await db
      .update(people)
      .set({ ...data, updated_at: new Date() })
      .where(eq(people.id, existing[0].id))
      .returning();
    return updated;
  }
  const [inserted] = await db.insert(people).values(data).returning();
  return inserted;
}

export async function getAllPeople() {
  return db.select().from(people).orderBy(desc(people.last_mentioned));
}

export async function getPersonById(id: string) {
  const [person] = await db.select().from(people).where(eq(people.id, id));
  return person ?? null;
}

export async function incrementPersonMention(personId: string) {
  await db
    .update(people)
    .set({
      mention_count: sql`mention_count + 1`,
      last_mentioned: new Date(),
    })
    .where(eq(people.id, personId));
}

export async function insertFact(data: {
  person_id: string;
  entry_id: string;
  fact: string;
  fact_type: string;
}) {
  const [record] = await db.insert(people_facts).values(data).returning();
  return record;
}

// ─── Prompt queries ────────────────────────────────────────────────────────────

export async function getPrompts() {
  return db.select().from(prompts);
}

export async function insertPrompt(data: {
  text: string;
  category: string;
  subcategory?: string;
  source: string;
}) {
  const [prompt] = await db.insert(prompts).values(data).returning();
  return prompt;
}

// ─── Goal queries ─────────────────────────────────────────────────────────────

export async function getGoals(category?: string) {
  if (category) {
    return db.select().from(goals).where(eq(goals.category, category)).orderBy(goals.sort_order);
  }
  return db.select().from(goals).orderBy(goals.sort_order);
}

export async function upsertGoal(data: { text: string; category: string; sort_order?: number }) {
  const [goal] = await db.insert(goals).values(data).returning();
  return goal;
}

export async function deleteGoal(id: string) {
  await db.delete(goals).where(eq(goals.id, id));
}

// ─── Connection queries ───────────────────────────────────────────────────────

export async function getConnections(includeDismissed = false) {
  if (includeDismissed) {
    return db.select().from(connections).orderBy(desc(connections.surprise_score));
  }
  return db
    .select()
    .from(connections)
    .where(eq(connections.dismissed, false))
    .orderBy(desc(connections.surprise_score));
}

export async function insertConnection(data: {
  pattern: string;
  insight: string;
  surprise_score: number;
  entries_involved: string[];
}) {
  const [row] = await db.insert(connections).values(data).returning();
  return row;
}

export async function dismissConnection(id: string) {
  await db.update(connections).set({ dismissed: true }).where(eq(connections.id, id));
}

export async function getStaleEntries(maxAgeMs = 24 * 60 * 60 * 1000) {
  const cutoff = new Date(Date.now() - maxAgeMs);
  return db
    .select()
    .from(entries)
    .where(
      and(
        sql`${entries.state} IN ('active', 'wrapping')`,
        sql`${entries.created_at} < ${cutoff}`
      )
    );
}
