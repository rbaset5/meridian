import { Command } from "@/lib/slash-commands";
import { cn } from "@/lib/utils";

const TYPE_COLORS: Record<Command["type"], string> = {
  session: "text-amber",
  entry: "text-green",
  navigation: "text-adv",
  system: "text-text-sec",
};

const TYPE_LABELS: Record<Command["type"], string> = {
  session: "Session",
  entry: "Entry",
  navigation: "Navigate",
  system: "System",
};

type CommandItemProps = {
  command: Command;
  isSelected: boolean;
  onSelect: () => void;
  onExecute: () => void;
};

export function CommandItem({ command, isSelected, onSelect, onExecute }: CommandItemProps) {
  return (
    <button
      onMouseEnter={onSelect}
      onClick={onExecute}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 text-left transition-colors rounded-md",
        isSelected ? "bg-amber-dim border border-amber/20" : "border border-transparent"
      )}
    >
      <span className="text-[11px] text-text-muted w-16 flex-shrink-0">
        /{command.name}
      </span>
      <span className="text-[11px] text-text-primary flex-1">
        {command.description}
      </span>
      <span className={cn("text-[9px] uppercase tracking-[0.08em]", TYPE_COLORS[command.type])}>
        {TYPE_LABELS[command.type]}
      </span>
    </button>
  );
}
