"use server";

import { db } from "@/lib/db";
import { entries } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function createEntry(type: string = "session") {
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

export async function getActiveEntry() {
  const [entry] = await db
    .select()
    .from(entries)
    .where(eq(entries.state, "active"))
    .orderBy(desc(entries.created_at))
    .limit(1);
  return entry ?? null;
}

export async function closeEntry(id: string) {
  await db
    .update(entries)
    .set({ state: "wrapping", updated_at: new Date() })
    .where(eq(entries.id, id));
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
  await db
    .update(entries)
    .set({ state, updated_at: new Date() })
    .where(eq(entries.id, id));
}

export async function getRecentEntriesAction(limit = 20) {
  return db
    .select()
    .from(entries)
    .orderBy(desc(entries.created_at))
    .limit(limit);
}

export async function getLastClosedEntryAction() {
  const [entry] = await db
    .select()
    .from(entries)
    .where(eq(entries.state, "closed"))
    .orderBy(desc(entries.created_at))
    .limit(1);
  return entry ?? null;
}

export async function updateEntryAnalysis(id: string, data: {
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
}) {
  await db
    .update(entries)
    .set({ ...data, updated_at: new Date() })
    .where(eq(entries.id, id));
}
