"use client";

import { useRouter } from "next/navigation";
import { dismissConnectionAction } from "./actions";

export function DismissButton({ connectionId }: { connectionId: string }) {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await dismissConnectionAction(connectionId);
        router.refresh();
      }}
      className="text-[10px] uppercase tracking-[0.08em] text-text-muted hover:text-text-sec transition-colors opacity-0 group-hover:opacity-100"
    >
      Dismiss
    </button>
  );
}
