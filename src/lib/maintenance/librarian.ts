import {
  getStaleEntries,
  getStats,
  updateStats,
  getAllClosedEntries,
} from "@/lib/db/queries";
import { bus } from "@/lib/events";

const DAY_MS = 24 * 60 * 60 * 1000;

async function runLibrarian() {
  console.log("[Librarian] Running maintenance...");

  // ── 1. Flag stale entries (24h+ in active/wrapping) ────────────────────────
  try {
    const stale = await getStaleEntries(DAY_MS);
    if (stale.length > 0) {
      const ids = stale.map((e) => e.id);
      console.log(`[Librarian] Found ${stale.length} stale entries:`, ids);
      // Emit event so UI can show a banner (no auto-close, user decides)
      await bus.emit("maintenance:stale-entries", { staleEntryIds: ids });
    }
  } catch (err) {
    console.error("[Librarian] Stale entry check failed:", err);
  }

  // ── 2. Recalculate stats from actual data ──────────────────────────────────
  try {
    const closedEntries = await getAllClosedEntries();
    const totalEntries = closedEntries.length;
    const totalWords = closedEntries.reduce((sum, e) => sum + (e.word_count ?? 0), 0);

    // Recalculate streak from entry dates
    const dates = closedEntries
      .map((e) => e.created_at ? new Date(e.created_at) : null)
      .filter((d): d is Date => d !== null)
      .map((d) => {
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      });

    const uniqueDays = [...new Set(dates)].sort((a, b) => b - a); // desc
    let streakCurrent = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (uniqueDays.length > 0) {
      // Check if the most recent entry is today or yesterday
      const mostRecent = uniqueDays[0];
      const diffFromToday = Math.floor((today.getTime() - mostRecent) / DAY_MS);

      if (diffFromToday <= 1) {
        streakCurrent = 1;
        for (let i = 1; i < uniqueDays.length; i++) {
          const gap = Math.floor((uniqueDays[i - 1] - uniqueDays[i]) / DAY_MS);
          if (gap === 1) {
            streakCurrent++;
          } else {
            break;
          }
        }
      }
    }

    const currentStats = await getStats();
    const streakLongest = Math.max(currentStats?.streak_longest ?? 0, streakCurrent);

    await updateStats({
      total_entries: totalEntries,
      total_words: totalWords,
      streak_current: streakCurrent,
      streak_longest: streakLongest,
      last_entry_date: uniqueDays.length > 0
        ? new Date(uniqueDays[0]).toISOString().split("T")[0]
        : undefined,
    });

    console.log(`[Librarian] Stats recalculated: ${totalEntries} entries, ${totalWords} words, streak ${streakCurrent}d`);
  } catch (err) {
    console.error("[Librarian] Stats recalculation failed:", err);
  }

  // ── 3. Log unreferenced carry-forwards ─────────────────────────────────────
  try {
    const closedEntries = await getAllClosedEntries();
    const entriesWithCarry = closedEntries.filter((e) => e.carry_forward);

    // A carry-forward is "referenced" if a later entry's conversation or tags mention similar keywords
    // For now, just log them — a future iteration could do semantic matching
    if (entriesWithCarry.length > 0) {
      console.log(
        `[Librarian] ${entriesWithCarry.length} entries have carry-forwards. ` +
        `Oldest: "${entriesWithCarry[entriesWithCarry.length - 1]?.title ?? "untitled"}"`
      );
    }
  } catch (err) {
    console.error("[Librarian] Carry-forward check failed:", err);
  }

  console.log("[Librarian] Maintenance complete.");
}

// ── Startup + interval scheduling ────────────────────────────────────────────

let initialized = false;

export function initLibrarian() {
  if (initialized) return;
  initialized = true;

  // Run immediately on startup
  runLibrarian().catch((err) => console.error("[Librarian] Startup run failed:", err));

  // Schedule daily run
  setInterval(() => {
    runLibrarian().catch((err) => console.error("[Librarian] Scheduled run failed:", err));
  }, DAY_MS);

  console.log("[Librarian] Initialized — running on startup + daily interval.");
}
