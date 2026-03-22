import { PageShell } from "@/components/layout/page-shell";
import { getConnections } from "@/lib/db/queries";
import { DismissButton } from "./dismiss-button";

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 8
      ? "text-amber phosphor-glow"
      : score >= 6
      ? "text-green"
      : "text-text-sec";

  return (
    <span className={`font-mono text-[11px] ${color}`}>
      {score}/10
    </span>
  );
}

export default async function ConnectionsPage() {
  let connectionsList: Awaited<ReturnType<typeof getConnections>> = [];
  try {
    connectionsList = await getConnections();
  } catch {
    // DB not connected
  }

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
            The Connector
          </div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">
            Connections
          </h1>
          <p className="text-[12px] text-text-muted mt-2 max-w-[50ch] leading-relaxed">
            Hidden patterns the Observer has noticed across your entries.
          </p>
        </div>

        {connectionsList.length === 0 ? (
          <p className="text-text-muted text-[13px] italic leading-relaxed">
            No connections discovered yet. The Connector looks for surprising
            patterns after each session close — keep writing.
          </p>
        ) : (
          <div className="space-y-6">
            {connectionsList.map((conn) => (
              <div
                key={conn.id}
                className="border border-border rounded-md p-5 bg-surface/50 group"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="font-mono text-[14px] text-text-primary leading-snug">
                    {conn.pattern}
                  </div>
                  <ScoreBadge score={conn.surprise_score} />
                </div>
                <p className="text-[12px] text-text-sec leading-relaxed mb-3">
                  {conn.insight}
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-[10px] text-text-muted">
                    {conn.surfaced_at
                      ? new Date(conn.surfaced_at).toLocaleDateString()
                      : ""}
                    {conn.entries_involved && Array.isArray(conn.entries_involved)
                      ? ` · ${(conn.entries_involved as string[]).length} entries`
                      : ""}
                  </div>
                  <DismissButton connectionId={conn.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
