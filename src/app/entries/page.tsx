import { PageShell } from "@/components/layout/page-shell";
import { getAllClosedEntries } from "@/lib/db/queries";
import Link from "next/link";

function formatDate(d: Date | string | null) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const TYPE_LABEL: Record<string, string> = {
  session: "Session",
  morning: "Morning",
  noon: "Noon",
  evening: "Evening",
  freewrite: "Freewrite",
  checkin: "Check-in",
  guided: "Guided",
  ask: "Ask",
};

export default async function EntriesPage() {
  let entries: Awaited<ReturnType<typeof getAllClosedEntries>> = [];
  try {
    entries = await getAllClosedEntries();
  } catch {
    // DB not connected
  }

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">Archive</div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">Entries</h1>
        </div>

        {entries.length === 0 ? (
          <p className="text-text-muted text-[13px] italic">
            No closed entries yet. Close a session with /close to start building your archive.
          </p>
        ) : (
          <div className="space-y-px">
            {entries.map((entry) => {
              const preview = (entry.conversation as Array<{ role: string; content: string }>)
                ?.find((m) => m.role === "user")
                ?.content?.slice(0, 120);

              return (
                <Link
                  key={entry.id}
                  href={`/?entryId=${entry.id}`}
                  className="block group"
                >
                  <div className="border border-transparent hover:border-border rounded-md px-4 py-3 -mx-4 transition-colors">
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="text-[9px] uppercase tracking-[0.1em] text-amber/60 w-16 shrink-0">
                        {TYPE_LABEL[entry.entry_type] ?? entry.entry_type}
                      </span>
                      <span className="text-[10px] text-text-muted">
                        {formatDate(entry.created_at)}
                      </span>
                      {entry.word_count ? (
                        <span className="text-[10px] text-text-muted ml-auto">
                          {entry.word_count} words
                        </span>
                      ) : null}
                    </div>

                    {entry.title ? (
                      <div className="font-mono text-[13px] text-text-primary mb-1">
                        {entry.title}
                      </div>
                    ) : null}

                    {preview && (
                      <div className="font-mono text-[12px] text-text-sec leading-relaxed line-clamp-2">
                        {preview}
                      </div>
                    )}

                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {entry.tags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] uppercase tracking-[0.08em] text-text-muted border border-border rounded px-1.5 py-0.5"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </PageShell>
  );
}
