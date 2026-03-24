import { getStaleEntries } from "@/lib/db/queries";

export async function GET() {
  try {
    const stale = await getStaleEntries();
    return Response.json({
      staleEntries: stale.map((e) => ({
        id: e.id,
        title: e.title ?? "(untitled)",
        state: e.state,
        createdAt: e.created_at,
      })),
    });
  } catch {
    return Response.json({ staleEntries: [] });
  }
}
