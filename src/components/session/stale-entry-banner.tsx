"use client";

import { useEffect, useState } from "react";

type StaleEntry = {
  id: string;
  title: string;
  state: string;
  createdAt: string;
};

export function StaleEntryBanner() {
  const [staleEntries, setStaleEntries] = useState<StaleEntry[]>([]);

  useEffect(() => {
    fetch("/api/stale-entries")
      .then((r) => r.json())
      .then((data) => setStaleEntries(data.staleEntries ?? []))
      .catch(() => {});
  }, []);

  if (staleEntries.length === 0) return null;

  return (
    <div className="mx-6 mt-4 px-4 py-3 border border-amber/30 rounded-md bg-amber/5">
      <div className="text-[10px] uppercase tracking-[0.1em] text-amber/70 mb-1.5">
        Unclosed Sessions
      </div>
      <div className="text-[12px] text-text-sec leading-relaxed">
        You have {staleEntries.length} session{staleEntries.length > 1 ? "s" : ""} left
        open for 24+ hours. Use <span className="font-mono text-amber/80">/close</span> to
        wrap them up, or they&apos;ll stay as drafts.
      </div>
      <div className="mt-2 space-y-1">
        {staleEntries.map((e) => (
          <div key={e.id} className="text-[11px] text-text-muted font-mono">
            · {e.title}{" "}
            <span className="text-[9px] text-text-muted/60">
              ({new Date(e.createdAt).toLocaleDateString()})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
