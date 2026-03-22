import { PageShell } from "@/components/layout/page-shell";
import { getPortrait, getStats } from "@/lib/db/queries";

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <div className="text-[9px] uppercase tracking-[0.12em] text-amber/60 mb-3 pb-2 border-b border-border">
        {label}
      </div>
      {children}
    </div>
  );
}

export default async function PortraitPage() {
  let portrait: Awaited<ReturnType<typeof getPortrait>> | null = null;
  let stats: Awaited<ReturnType<typeof getStats>> | null = null;
  try {
    [portrait, stats] = await Promise.all([getPortrait(), getStats()]);
  } catch {
    // DB not connected
  }

  const empty = !portrait || (!portrait.who_becoming && !portrait.recurring_themes?.length);

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
            The Quiet Observer
          </div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">Portrait</h1>
          {stats && (
            <div className="flex gap-6 mt-3">
              <div>
                <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted">Entries</div>
                <div className="font-mono text-[18px] text-text-primary">{stats.total_entries ?? 0}</div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted">Words</div>
                <div className="font-mono text-[18px] text-text-primary">{(stats.total_words ?? 0).toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted">Streak</div>
                <div className="font-mono text-[18px] text-text-primary">{stats.streak_current ?? 0}d</div>
              </div>
            </div>
          )}
        </div>

        {empty ? (
          <p className="text-text-muted text-[13px] italic leading-relaxed">
            The Observer hasn&apos;t built your portrait yet. Close a few entries with /close — it
            updates after each one.
          </p>
        ) : (
          <>
            {portrait?.who_becoming && (
              <Section label="Who You're Becoming">
                <p className="font-mono text-[14px] text-ai leading-[1.9] pl-3.5 border-l-2 border-amber-dim">
                  {portrait.who_becoming}
                </p>
              </Section>
            )}

            {portrait?.recurring_themes && portrait.recurring_themes.length > 0 && (
              <Section label="Recurring Themes">
                <div className="space-y-2">
                  {portrait.recurring_themes.map((t) => (
                    <div key={t.theme} className="flex items-baseline gap-3">
                      <span className="font-mono text-[13px] text-text-primary w-48 shrink-0">
                        {t.theme}
                      </span>
                      <span className="text-[10px] text-text-muted">
                        ×{t.mention_count}
                      </span>
                      <span
                        className={`text-[9px] uppercase tracking-[0.08em] ml-auto ${
                          t.trend === "rising"
                            ? "text-green"
                            : t.trend === "declining"
                            ? "text-text-muted"
                            : "text-text-sec"
                        }`}
                      >
                        {t.trend}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {portrait?.language_patterns && portrait.language_patterns.length > 0 && (
              <Section label="Language Patterns">
                <div className="space-y-3">
                  {portrait.language_patterns.map((p) => (
                    <div key={p.pattern}>
                      <div className="font-mono text-[12px] text-amber/80 mb-0.5">{p.pattern}</div>
                      <div className="text-[12px] text-text-sec leading-relaxed">{p.description}</div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {portrait?.narrative_threads && portrait.narrative_threads.length > 0 && (
              <Section label="Narrative Threads">
                <div className="space-y-2">
                  {portrait.narrative_threads.map((t) => (
                    <div key={t.thread} className="flex items-baseline gap-3">
                      <span className="font-mono text-[13px] text-text-primary flex-1">
                        {t.thread}
                      </span>
                      <span
                        className={`text-[9px] uppercase tracking-[0.08em] shrink-0 ${
                          t.status === "active"
                            ? "text-amber/70"
                            : t.status === "shifting"
                            ? "text-adv"
                            : "text-text-muted"
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {portrait?.execution_pattern && (
              <Section label="Follow-Through">
                <div className="flex gap-8 mb-4">
                  <div>
                    <div className="font-mono text-[22px] text-green">
                      {portrait.execution_pattern.acted_count}
                    </div>
                    <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted">Acted on</div>
                  </div>
                  <div>
                    <div className="font-mono text-[22px] text-text-sec">
                      {portrait.execution_pattern.ignored_count}
                    </div>
                    <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted">Let pass</div>
                  </div>
                </div>
                {portrait.execution_pattern.details?.slice(0, 5).map((d, i) => (
                  <div key={i} className="flex items-baseline gap-3 py-1.5 border-b border-border/50">
                    <span className="font-mono text-[12px] text-text-primary flex-1">{d.text}</span>
                    <span
                      className={`text-[9px] uppercase tracking-[0.08em] shrink-0 ${
                        d.status === "acted" ? "text-green" : "text-text-muted"
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                ))}
              </Section>
            )}

            {portrait?.council_frequency && Object.keys(portrait.council_frequency).length > 0 && (
              <Section label="Most Active Voices">
                <div className="space-y-1.5">
                  {Object.entries(portrait.council_frequency)
                    .sort(([, a], [, b]) => b - a)
                    .slice(0, 6)
                    .map(([name, count]) => (
                      <div key={name} className="flex items-center gap-3">
                        <span className="font-mono text-[12px] text-text-primary w-40 shrink-0">
                          {name}
                        </span>
                        <div className="flex-1 h-px bg-border" />
                        <span className="text-[10px] text-text-muted">×{count}</span>
                      </div>
                    ))}
                </div>
              </Section>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
