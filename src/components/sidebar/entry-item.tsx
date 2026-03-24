"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type EntryItemProps = {
  id: string;
  entry_type: string;
  exchange_count: number;
  created_at: Date | string;
  preview?: string;
  isActive?: boolean;
  onSelect?: () => void;
};

function formatDate(date: Date | string) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function EntryItem({ id, entry_type, exchange_count, created_at, preview, isActive, onSelect }: EntryItemProps) {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/?entryId=${id}`);
    onSelect?.();
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "w-full text-left px-3 py-2 rounded-md transition-colors border-l-2",
        isActive
          ? "border-amber bg-amber-dim"
          : "border-transparent hover:bg-surface"
      )}
    >
      <div className="flex justify-between items-baseline gap-2">
        <span className="text-[10px] text-text-sec uppercase tracking-[0.08em]">
          {formatDate(created_at)}
        </span>
        <span className="text-[9px] text-text-muted">
          {exchange_count} exchange{exchange_count !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="text-[11px] text-text-primary mt-0.5 truncate capitalize">
        {entry_type}
      </div>
      {preview && (
        <div className="text-[10px] text-text-muted mt-0.5 truncate opacity-60">
          {preview}
        </div>
      )}
    </button>
  );
}
