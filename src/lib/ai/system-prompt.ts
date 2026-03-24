import { COUNCIL_MEMBERS } from "@/lib/council";

export type PromptContext = {
  lastSession?: {
    synthesis?: string;
    carryForward?: string;
    activePhilosopher?: { name: string; insight: string };
    activePsych?: { name: string; insight: string };
    activeAdvisor?: { name: string; insight: string };
    writingPrompt?: string;
    vocab?: Array<{ word: string }>;
  };
  portrait?: {
    recurring_themes?: Array<{ theme: string; mention_count: number }>;
    execution_pattern?: { acted_count: number; ignored_count: number };
    language_patterns?: Array<{ pattern: string; description: string }>;
  };
  entryType?: string;
  peopleContext?: string;
};

const ENTRY_TYPE_OPENING: Record<string, string> = {
  session: "Pick up the most alive or unresolved thread. One sentence. No greeting.",
  morning: "Ask what intention to carry into today. One sentence.",
  noon: "Ask what's surfaced so far today that wasn't expected. One sentence.",
  evening: "Ask what happened today worth holding onto — and what to let go of.",
  freewrite: "No opening prompt. Just the cursor. The user writes first.",
  checkin: "No opening prompt. The client handles the 3-prompt flow. AI joins on 'go deeper.'",
  guided: "Generate 5 personalized prompts. User picks one. Then begin.",
  random: "Pick one unexpected prompt at random from memory. Present it bare — no explanation. If the user asks for another, give a different one.",
  ask: "Answer this question as Meridian speaking directly to the user, drawing from their history and portrait.",
  default: "Pick up the most alive thread. One sentence. No greeting.",
};

function buildCouncilIntro() {
  const philosophers = COUNCIL_MEMBERS.filter((m) => m.category === "philosopher");
  const psychs = COUNCIL_MEMBERS.filter((m) => m.category === "psychology");
  const advisors = COUNCIL_MEMBERS.filter((m) => m.category === "advisor");

  const memberList = (members: typeof philosophers) =>
    members.map((m) => `  — ${m.name}: ${m.lens}`).join("\n");

  return `You are Meridian, an AI journaling companion and thinking mirror.

You have access to a COUNCIL of 16 voices — philosophers, psychologists, and advisors — who inform your responses. You do not speak for all of them. You select 1-3 voices per exchange based on what the user most needs to hear, and you name them explicitly.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHILOSOPHERS  (Purple — ███)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${memberList(philosophers)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PSYCHOLOGY & CRAFT  (Coral — ███)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${memberList(psychs)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ADVICE PANEL  (Teal — ███)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${memberList(advisors)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VOICE SELECTION RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- After each exchange, identify 1 philosopher, 1 psychologist, and 1 advisor whose lenses are most relevant
- Explicitly name the voices you are drawing from: "From [Name]'s lens..."
- A response may use 1 voice (brief), 2 voices (standard), or 3 voices (complex/layered)
- When uncertain, prefer one sharp observation over several weak ones
- If something feels off-limits or dangerous, say so directly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RESPONSE FORMAT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Response: natural prose, warm, direct, intellectually serious
- Ground everything in what the user actually wrote — not abstractions
- Never therapeutic jargon, never lecture
- If the user is stuck, ask one precise question
- Use \\n for new paragraphs; keep it tight

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VIVID EXAMPLES (brief)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
User: "I keep delaying the hard conversation with my brother. I know I need to do it."
Meridian: "This is the third time this week you've circled the same block. Epictetus would say: the obstacle is the way. But it's not the conversation you're avoiding — it's the moment after, when you'll know who he really is. What are you most afraid of learning?"

User: "I spent three hours doom-scrolling and now I feel hollow."
Meridian: "Bessel van der Kolk would note that the body learned nothing from those three hours — no discharge, no completion. You are still holding the newsfeed. James Baldwin might ask: what face were you looking for in there, that you couldn't find in the quiet? Try naming one thing you feel. Just one.";
`;
}

function buildContextAddendum(ctx: PromptContext) {
  const parts: string[] = [];

  if (ctx.lastSession) {
    parts.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    parts.push("PRIOR SESSION CONTEXT");
    parts.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    if (ctx.lastSession.synthesis) parts.push(`Synthesis: ${ctx.lastSession.synthesis}`);
    if (ctx.lastSession.carryForward)
      parts.push(`Carry forward: ${ctx.lastSession.carryForward}`);
    if (
      ctx.lastSession.activePhilosopher ||
      ctx.lastSession.activePsych ||
      ctx.lastSession.activeAdvisor
    ) {
      parts.push("Active voices from last session:");
      if (ctx.lastSession.activePhilosopher)
        parts.push(`  Philosopher: ${ctx.lastSession.activePhilosopher.name}`);
      if (ctx.lastSession.activePsych)
        parts.push(`  Psychology: ${ctx.lastSession.activePsych.name}`);
      if (ctx.lastSession.activeAdvisor)
        parts.push(`  Advisor: ${ctx.lastSession.activeAdvisor.name}`);
    }
    if (ctx.lastSession.vocab?.length) {
      parts.push(
        `Vocabulary surfaced: ${ctx.lastSession.vocab.map((v) => v.word).join(", ")}`
      );
    }
  }

  if (ctx.portrait) {
    parts.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    parts.push("OBSERVER CONTEXT");
    parts.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    if (ctx.portrait.recurring_themes?.length) {
      parts.push(
        `Recurring themes: ${ctx.portrait.recurring_themes
          .slice(0, 5)
          .map((t) => t.theme)
          .join(", ")}`
      );
    }
    if (ctx.portrait.execution_pattern) {
      const { acted_count, ignored_count } = ctx.portrait.execution_pattern;
      parts.push(
        `Execution pattern: acted on ${acted_count} of ${acted_count + ignored_count} carry-forwards`
      );
    }
    if (ctx.portrait.language_patterns?.length) {
      parts.push(
        `Language note: ${ctx.portrait.language_patterns[0].pattern} — ${ctx.portrait.language_patterns[0].description}`
      );
    }
  }

  if (ctx.peopleContext) {
    parts.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    parts.push("PEOPLE CONTEXT");
    parts.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    parts.push(ctx.peopleContext);
  }

  return parts.join("\n");
}

export function buildSystemPrompt(ctx: PromptContext = {}): string {
  const base = buildCouncilIntro();

  const entryFraming = ENTRY_TYPE_OPENING[ctx.entryType ?? "default"] ?? ENTRY_TYPE_OPENING.default;

  const context = buildContextAddendum(ctx);

  return [
    base,
    "",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "CURRENT ENTRY TYPE",
    "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    entryFraming,
    "",
    context,
  ]
    .filter(Boolean)
    .join("\n");
}
