import { PageShell } from "@/components/layout/page-shell";
import { getAllPeople } from "@/lib/db/queries";
import { db } from "@/lib/db";
import { people_facts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

async function getPersonFacts(personId: string) {
  return db
    .select()
    .from(people_facts)
    .where(eq(people_facts.person_id, personId))
    .orderBy(desc(people_facts.date_mentioned))
    .limit(8);
}

const FACT_TYPE_COLOR: Record<string, string> = {
  event: "text-text-sec",
  detail: "text-text-sec",
  commitment: "text-amber/80",
  vague_flag: "text-text-muted italic",
};

export default async function PeoplePage() {
  let allPeople: Awaited<ReturnType<typeof getAllPeople>> = [];
  try {
    allPeople = await getAllPeople();
  } catch {
    // DB not connected
  }

  const peopleWithFacts = await Promise.all(
    allPeople.map(async (person) => {
      try {
        const facts = await getPersonFacts(person.id);
        return { person, facts };
      } catch {
        return { person, facts: [] };
      }
    })
  );

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">Relationships</div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">People</h1>
          {allPeople.length > 0 && (
            <div className="text-[10px] text-text-muted mt-1">{allPeople.length} people mentioned</div>
          )}
        </div>

        {allPeople.length === 0 ? (
          <p className="text-text-muted text-[13px] italic leading-relaxed">
            No people tracked yet. The Observer extracts people and facts from your entries when you
            /close a session.
          </p>
        ) : (
          <div className="space-y-8">
            {peopleWithFacts.map(({ person, facts }) => (
              <div key={person.id}>
                <div className="flex items-baseline gap-3 mb-3 pb-2 border-b border-border">
                  <span className="font-mono text-[15px] text-text-primary">{person.name}</span>
                  {person.relationship && (
                    <span className="text-[10px] text-text-muted">{person.relationship}</span>
                  )}
                  <span className="text-[9px] text-text-muted ml-auto">
                    ×{person.mention_count ?? 0} mentions
                  </span>
                </div>

                {facts.length === 0 ? (
                  <p className="text-[11px] text-text-muted italic pl-3">No facts recorded yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {facts.map((f) => (
                      <div key={f.id} className="flex gap-3 items-baseline pl-3">
                        <span
                          className={`text-[9px] uppercase tracking-[0.08em] w-20 shrink-0 ${
                            FACT_TYPE_COLOR[f.fact_type] ?? "text-text-muted"
                          }`}
                        >
                          {f.fact_type}
                        </span>
                        <span className="font-mono text-[12px] text-text-primary leading-relaxed">
                          {f.fact}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
