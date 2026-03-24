import { PageShell } from "@/components/layout/page-shell";
import { getPrompts } from "@/lib/db/queries";

const CATEGORY_LABEL: Record<string, string> = {
  personalized: "Personalized",
  morning: "Morning",
  noon: "Noon",
  evening: "Evening",
  guided: "Guided",
  ask_meridian: "Ask Meridian",
  situational: "Situational",
  framework: "Framework",
  proverb: "Proverbs",
  system: "System",
};

export default async function PromptsPage() {
  let allPrompts: Awaited<ReturnType<typeof getPrompts>> = [];
  try {
    allPrompts = await getPrompts();
  } catch {
    // DB not connected
  }

  const active = allPrompts.filter((p) => !p.is_archived);

  // Group by category
  const grouped = active.reduce<Record<string, typeof active>>((acc, p) => {
    const cat = p.category ?? "system";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

  const categories = Object.keys(grouped).sort((a, b) => {
    // personalized first
    if (a === "personalized") return -1;
    if (b === "personalized") return 1;
    return a.localeCompare(b);
  });

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">Library</div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">Prompts</h1>
          {active.length > 0 && (
            <div className="text-[10px] text-text-muted mt-1">{active.length} prompts</div>
          )}
        </div>

        {active.length === 0 ? (
          <p className="text-text-muted text-[13px] italic leading-relaxed">
            No prompts yet. The Observer generates personalized prompts when you close entries with
            /close.
          </p>
        ) : (
          <div className="space-y-8">
            {categories.map((cat) => (
              <div key={cat}>
                <div className="text-[9px] uppercase tracking-[0.12em] text-amber/60 mb-3 pb-2 border-b border-border">
                  {CATEGORY_LABEL[cat] ?? cat}
                  <span className="text-text-muted ml-2">({grouped[cat].length})</span>
                </div>
                <div className="space-y-3">
                  {grouped[cat].map((prompt) => (
                    <div
                      key={prompt.id}
                      className="group pl-3.5 border-l-2 border-border hover:border-amber/30 transition-colors"
                    >
                      <p className="font-mono text-[13px] text-text-primary leading-[1.8]">
                        {prompt.text}
                      </p>
                      <div className="flex gap-3 mt-1">
                        {prompt.source === "observer" && (
                          <span className="text-[9px] uppercase tracking-[0.08em] text-adv/70">
                            Observer
                          </span>
                        )}
                        {prompt.is_bookmarked && (
                          <span className="text-[9px] uppercase tracking-[0.08em] text-amber/60">
                            Bookmarked
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
