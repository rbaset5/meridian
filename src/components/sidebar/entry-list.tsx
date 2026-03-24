"use client";

import { useState, useEffect } from "react";
import { getRecentEntriesAction } from "@/app/actions/entry";
import { EntryItem } from "./entry-item";

type Entry = {
  id: string;
  entry_type: string;
  exchange_count: number;
  created_at: Date | string;
  conversation: Array<{ role: string; content: string }>;
};

type EntryListProps = {
  activeEntryId?: string | null;
  onEntrySelect?: (id: string) => void;
};

export function EntryList({ activeEntryId, onEntrySelect }: EntryListProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getRecentEntriesAction(20);
        setEntries(data as Entry[]);
      } catch {
        // DB not connected yet
        setEntries([]);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [activeEntryId]);

  if (isLoading) {
    return (
      <div className="space-y-1 px-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 bg-surface rounded-md animate-pulse" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="px-3 text-[10px] text-text-muted italic">
        No entries yet.
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      {entries.map((entry) => {
        const firstUserMessage = entry.conversation?.find((m) => m.role === "user");
        const preview = firstUserMessage?.content?.slice(0, 50);
        return (
          <EntryItem
            key={entry.id}
            id={entry.id}
            entry_type={entry.entry_type}
            exchange_count={entry.exchange_count ?? 0}
            created_at={entry.created_at}
            preview={preview}
            isActive={entry.id === activeEntryId}
            onSelect={() => onEntrySelect?.(entry.id)}
          />
        );
      })}
    </div>
  );
}
