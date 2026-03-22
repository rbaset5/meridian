// ─── In-process event bus ────────────────────────────────────────────────────
// Lightweight pub/sub for decoupling pipeline stages.
// All handlers run in-process — no external deps.

type Handler<T = unknown> = (payload: T) => Promise<void> | void;

type EventMap = {
  "entry:closed": { entryId: string };
  "analysis:complete": {
    entryId: string;
    analysis: unknown;
    people: unknown;
    prompts: unknown;
  };
  "portrait:updated": {
    entryId: string;
    analysis: unknown;
  };
  "connections:found": {
    entryId: string;
    count: number;
  };
  "maintenance:stale-entries": {
    staleEntryIds: string[];
  };
};

class EventBus {
  private handlers = new Map<string, Handler[]>();

  on<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): void {
    const list = this.handlers.get(event) ?? [];
    list.push(handler as Handler);
    this.handlers.set(event, list);
  }

  async emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): Promise<void> {
    const list = this.handlers.get(event) ?? [];
    for (const handler of list) {
      try {
        await handler(payload);
      } catch (err) {
        console.error(`[EventBus] handler failed for "${event}":`, err);
      }
    }
  }
}

// Singleton — shared across the entire server process
export const bus = new EventBus();
export type { EventMap };
