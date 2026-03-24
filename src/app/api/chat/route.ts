import { streamText, convertToModelMessages, UIMessage } from "ai";
import { after } from "next/server";
import { SESSION_MODEL } from "@/lib/ai/models";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import {
  updateEntryConversation,
  updateEntryState,
} from "@/app/actions/entry";
import { bus } from "@/lib/events";
// Side-effect imports: register event handlers on first load
import "@/lib/ai/pipeline";
import "@/lib/ai/connector";
import { initLibrarian } from "@/lib/maintenance/librarian";
initLibrarian();
import { getPortrait, getAllPeople } from "@/lib/db/queries";
import { db } from "@/lib/db";
import { entries } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export const maxDuration = 60;

async function getLastClosedEntry(excludeId: string) {
  const [entry] = await db
    .select()
    .from(entries)
    .where(eq(entries.state, "closed"))
    .orderBy(desc(entries.created_at))
    .limit(1);
  // If the only closed entry is the one we just closed, it's not "last session"
  return entry?.id === excludeId ? null : (entry ?? null);
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const entryId = url.searchParams.get("entryId") ?? "";
  const entryType = url.searchParams.get("entryType") ?? "session";

  const { messages }: { messages: UIMessage[] } = await req.json();

  // Extract last user message text from parts (v6 UIMessage format)
  const lastUserMessage = messages[messages.length - 1];
  const lastText =
    lastUserMessage?.parts
      ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
      ?.map((p) => p.text)
      ?.join("") ?? "";

  const isCloseSession = lastText.includes("[CLOSE_SESSION]");

  // Load context for system prompt (portrait + last session)
  const [portrait, lastEntry, allPeople] = await Promise.all([
    getPortrait().catch(() => null),
    getLastClosedEntry(entryId).catch(() => null),
    getAllPeople().catch(() => []),
  ]);

  // Build people context string for the system prompt
  const peopleContext =
    allPeople.length > 0
      ? allPeople
          .slice(0, 10)
          .map((p) => `${p.name}${p.relationship ? ` (${p.relationship})` : ""}`)
          .join(", ")
      : undefined;

  const system = buildSystemPrompt({
    entryType,
    portrait: portrait
      ? {
          recurring_themes: portrait.recurring_themes ?? undefined,
          execution_pattern: portrait.execution_pattern ?? undefined,
          language_patterns: portrait.language_patterns ?? undefined,
        }
      : undefined,
    lastSession: lastEntry
      ? {
          synthesis: lastEntry.synthesis ?? undefined,
          carryForward: lastEntry.carry_forward ?? undefined,
          activePhilosopher: (lastEntry.active_philosopher as { name: string; insight: string } | null) ?? undefined,
          activePsych: (lastEntry.active_psych as { name: string; insight: string } | null) ?? undefined,
          activeAdvisor: (lastEntry.active_advisor as { name: string; insight: string } | null) ?? undefined,
        }
      : undefined,
    peopleContext,
  });

  const result = streamText({
    model: SESSION_MODEL,
    system,
    messages: await convertToModelMessages(messages),
  });

  after(async () => {
    if (!entryId) return;
    try {
      const exchangeCount = messages.filter((m) => m.role === "user").length;
      const wordCount = messages.reduce((acc, m) => {
        const text = m.parts
          ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
          ?.map((p) => p.text)
          ?.join("") ?? "";
        return acc + (text ? text.split(/\s+/).length : 0);
      }, 0);

      const conversation = messages.map((m) => ({
        role: m.role,
        content:
          m.parts
            ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
            ?.map((p) => p.text)
            ?.join("") ?? "",
      }));

      await updateEntryConversation(entryId, conversation, exchangeCount, wordCount);

      if (isCloseSession) {
        await updateEntryState(entryId, "closed");
        await bus.emit("entry:closed", { entryId });
      }
    } catch (err) {
      console.error("Failed to process conversation:", err);
    }
  });

  return result.toUIMessageStreamResponse();
}
