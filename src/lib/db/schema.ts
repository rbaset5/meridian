import {
  pgTable,
  text,
  boolean,
  integer,
  uuid,
  jsonb,
  timestamp,
  index,
  primaryKey,
  varchar,
  date,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── entries ─────────────────────────────────────────────────────────────────

export const entries = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entry_type: text("entry_type").notNull(), // 'session' | 'morning' | 'noon' | 'evening' | 'guided' | 'freewrite' | 'checkin' | 'ask'
    title: text("title"),
    is_draft: boolean("is_draft").default(false),
    state: text("state").notNull().default("active"), // 'active' | 'wrapping' | 'closed'
    conversation: jsonb("conversation").$type<Array<{ role: string; content: string }>>().notNull().default([]),
    exchange_count: integer("exchange_count").default(0),
    word_count: integer("word_count").default(0),
    synthesis: text("synthesis"),
    carry_forward: text("carry_forward"),
    active_philosopher: jsonb("active_philosopher").$type<{ name: string; insight: string }>(),
    active_psych: jsonb("active_psych").$type<{ name: string; insight: string }>(),
    active_advisor: jsonb("active_advisor").$type<{ name: string; insight: string }>(),
    vocab: jsonb("vocab").$type<Array<{ word: string; definition: string }>>(),
    writing_prompt: text("writing_prompt"),
    llm_reflection: text("llm_reflection"),
    external_quote: text("external_quote"),
    quote_attribution: text("quote_attribution"),
    proverb: text("proverb"),
    proverb_attribution: text("proverb_attribution"),
    tags: text("tags").array(),
    topics: text("topics").array(),
    grateful: text("grateful"),
    stress: text("stress"),
    looking_forward: text("looking_forward"),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("entries_created_at_idx").on(table.created_at),
    index("entries_entry_type_idx").on(table.entry_type),
    index("entries_is_draft_idx").on(table.is_draft),
    index("entries_state_idx").on(table.state),
  ]
);

// ─── messages (denormalized) ─────────────────────────────────────────────────

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entry_id: uuid("entry_id").references(() => entries.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // 'user' | 'assistant'
    content: text("content").notNull(),
    sequence: integer("sequence").notNull(),
    created_at: timestamp("created_at").defaultNow(),
  },
  (table) => [index("messages_entry_id_idx").on(table.entry_id)]
);

// ─── people ──────────────────────────────────────────────────────────────────

export const people = pgTable(
  "people",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    relationship: text("relationship"),
    notes: text("notes"),
    mention_count: integer("mention_count").default(0),
    first_mentioned: timestamp("first_mentioned"),
    last_mentioned: timestamp("last_mentioned"),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
  },
  (table) => [index("people_name_idx").on(table.name)]
);

// ─── people_facts ────────────────────────────────────────────────────────────

export const people_facts = pgTable(
  "people_facts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    person_id: uuid("person_id").references(() => people.id, { onDelete: "cascade" }),
    entry_id: uuid("entry_id").references(() => entries.id, { onDelete: "cascade" }),
    fact: text("fact").notNull(),
    fact_type: text("fact_type").notNull(), // 'event' | 'detail' | 'commitment' | 'vague_flag'
    date_mentioned: timestamp("date_mentioned").defaultNow(),
  },
  (table) => [index("people_facts_person_id_date_idx").on(table.person_id, table.date_mentioned)]
);

// ─── entry_people (junction) ──────────────────────────────────────────────────

export const entry_people = pgTable(
  "entry_people",
  {
    entry_id: uuid("entry_id").notNull().references(() => entries.id, { onDelete: "cascade" }),
    person_id: uuid("person_id").notNull().references(() => people.id, { onDelete: "cascade" }),
    context: text("context"),
  },
  (table) => [primaryKey({ columns: [table.entry_id, table.person_id] })]
);

// ─── prompts ──────────────────────────────────────────────────────────────────

export const prompts = pgTable(
  "prompts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    text: text("text").notNull(),
    category: text("category").notNull(), // 'personalized' | 'morning' | 'noon' | 'evening' | 'guided' | 'ask_meridian' | 'situational' | 'framework' | 'proverb'
    subcategory: text("subcategory"), // 'knowing_your_needs' | 'nervous_system' | 'cbt_reframing' | 'ifs' | 'act' | etc.
    source: text("source").notNull(), // 'system' | 'observer' | 'user'
    is_bookmarked: boolean("is_bookmarked").default(false),
    is_archived: boolean("is_archived").default(false),
    last_used: timestamp("last_used"),
    created_at: timestamp("created_at").defaultNow(),
  },
  (table) => [index("prompts_category_idx").on(table.category)]
);

// ─── goals ────────────────────────────────────────────────────────────────────

export const goals = pgTable(
  "goals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    text: text("text").notNull(),
    category: text("category").notNull(), // 'ingredient' | 'goal'
    is_active: boolean("is_active").default(true),
    sort_order: integer("sort_order").default(0),
    created_at: timestamp("created_at").defaultNow(),
  }
);

// ─── portrait (singleton, id=1) ───────────────────────────────────────────────

export const portrait = pgTable(
  "portrait",
  {
    id: integer("id").primaryKey().default(1),
    recurring_themes: jsonb("recurring_themes").$type<
      Array<{
        theme: string;
        mention_count: number;
        first_seen: string;
        last_seen: string;
        trend: string;
      }>
    >(),
    language_patterns: jsonb("language_patterns").$type<
      Array<{ pattern: string; description: string; frequency: number }>
    >(),
    narrative_threads: jsonb("narrative_threads").$type<
      Array<{ thread: string; status: string; first_seen: string; last_seen: string }>
    >(),
    execution_pattern: jsonb("execution_pattern").$type<{
      acted_count: number;
      ignored_count: number;
      details: Array<{ text: string; made_date: string; status: string }>;
    }>(),
    council_frequency: jsonb("council_frequency").$type<Record<string, number>>(),
    who_becoming: text("who_becoming"),
    updated_at: timestamp("updated_at").defaultNow(),
  }
);

// ─── stats (singleton, id=1) ────────────────────────────────────────────────

export const stats = pgTable(
  "stats",
  {
    id: integer("id").primaryKey().default(1),
    total_entries: integer("total_entries").default(0),
    total_words: integer("total_words").default(0),
    streak_current: integer("streak_current").default(0),
    streak_longest: integer("streak_longest").default(0),
    last_entry_date: date("last_entry_date"),
    updated_at: timestamp("updated_at").defaultNow(),
  }
);

// ─── connections ─────────────────────────────────────────────────────────────

export const connections = pgTable(
  "connections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pattern: text("pattern").notNull(),
    insight: text("insight").notNull(),
    surprise_score: integer("surprise_score").notNull().default(5),
    entries_involved: jsonb("entries_involved").$type<string[]>().default([]),
    surfaced_at: timestamp("surfaced_at").defaultNow(),
    dismissed: boolean("dismissed").default(false),
  },
  (table) => [
    index("connections_surprise_idx").on(table.surprise_score),
    index("connections_dismissed_idx").on(table.dismissed),
  ]
);

// ─── Relations ────────────────────────────────────────────────────────────────

export const entriesRelations = relations(entries, ({ many }) => ({
  messages: many(messages),
  people_facts: many(people_facts),
  entry_people: many(entry_people),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  entry: one(entries, {
    fields: [messages.entry_id],
    references: [entries.id],
  }),
}));

export const peopleRelations = relations(people, ({ many }) => ({
  facts: many(people_facts),
  entry_people: many(entry_people),
}));

export const people_factsRelations = relations(people_facts, ({ one }) => ({
  person: one(people, {
    fields: [people_facts.person_id],
    references: [people.id],
  }),
  entry: one(entries, {
    fields: [people_facts.entry_id],
    references: [entries.id],
  }),
}));

export const entry_peopleRelations = relations(entry_people, ({ one }) => ({
  entry: one(entries, {
    fields: [entry_people.entry_id],
    references: [entries.id],
  }),
  person: one(people, {
    fields: [entry_people.person_id],
    references: [people.id],
  }),
}));
