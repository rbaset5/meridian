import { Command } from "@/lib/slash-commands";
import { CommandItem } from "./command-item";
import { useEffect, useRef } from "react";

type CommandPaletteProps = {
  commands: Command[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onExecute: (command: Command) => void;
};

export function CommandPalette({ commands, selectedIndex, onSelect, onExecute }: CommandPaletteProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll selected item into view
  useEffect(() => {
    const item = listRef.current?.children[selectedIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  if (commands.length === 0) {
    return (
      <div className="border border-border bg-card rounded-lg shadow-xl overflow-hidden mb-2">
        <div className="px-3 py-2 text-[11px] text-text-muted italic">
          No commands match.
        </div>
      </div>
    );
  }

  return (
    <div
      ref={listRef}
      className="border border-border bg-card rounded-lg shadow-xl overflow-hidden mb-2 max-h-[240px] overflow-y-auto"
    >
      <div className="px-3 py-1.5 text-[9px] uppercase tracking-[0.1em] text-text-muted border-b border-border">
        Commands
      </div>
      <div className="p-1 space-y-0.5">
        {commands.map((cmd, i) => (
          <CommandItem
            key={cmd.name}
            command={cmd}
            isSelected={i === selectedIndex}
            onSelect={() => onSelect(i)}
            onExecute={() => onExecute(cmd)}
          />
        ))}
      </div>
    </div>
  );
}
