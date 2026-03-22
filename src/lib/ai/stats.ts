import { updateStats, getStats } from "@/lib/db/queries";

export async function updateEntryStats(
  entryId: string,
  wordCount: number,
  entryCreatedAt: Date
) {
  try {
    const stats = await getStats();
    if (!stats) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const entryDate = new Date(entryCreatedAt);
    entryDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));

    let streak_current = stats.streak_current ?? 0;
    let streak_longest = stats.streak_longest ?? 0;

    if (diffDays === 0) {
      // Same day - no streak change
    } else if (diffDays === 1) {
      // Consecutive day
      streak_current = (stats.streak_current ?? 0) + 1;
      streak_longest = Math.max(streak_longest, streak_current);
    } else {
      // Streak broken
      streak_current = 1;
    }

    await updateStats({
      total_entries: (stats.total_entries ?? 0) + 1,
      total_words: (stats.total_words ?? 0) + wordCount,
      streak_current,
      streak_longest,
      last_entry_date: entryDate.toISOString().split("T")[0],
    });
  } catch (err) {
    console.error("Stats update failed:", err);
  }
}
