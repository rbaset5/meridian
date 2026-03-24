"use client";

import { useState, useEffect } from "react";
import { createEntry, getActiveEntry } from "@/app/actions/entry";

export function useSession() {
  const [entryId, setEntryId] = useState<string | null>(null);
  const [entryType, setEntryType] = useState<string>("session");
  const [exchangeCount, setExchangeCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function init() {
      try {
        const active = await getActiveEntry();
        if (active) {
          setEntryId(active.id);
          setEntryType(active.entry_type);
          setExchangeCount(active.exchange_count ?? 0);
        } else {
          const entry = await createEntry("session");
          setEntryId(entry.id);
        }
      } catch (err) {
        console.error("Session init error:", err);
        // Still create an entry even if DB is not connected
        try {
          const entry = await createEntry("session");
          setEntryId(entry.id);
        } catch {
          // silently fail
        }
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  const startNewSession = async (type: string = "session") => {
    try {
      const entry = await createEntry(type);
      setEntryId(entry.id);
      setEntryType(type);
      setExchangeCount(0);
      return entry;
    } catch (err) {
      console.error("Failed to start new session:", err);
      return null;
    }
  };

  return { entryId, entryType, exchangeCount, isLoading, startNewSession };
}
