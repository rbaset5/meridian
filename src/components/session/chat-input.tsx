"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Command } from "@/lib/slash-commands";
import { CommandPalette } from "@/components/slash-command/command-palette";
import { useSlashCommands } from "@/hooks/use-slash-commands";

type ChatInputProps = {
  onSend: (text: string) => void;
  onCommand: (command: Command) => void;
  disabled?: boolean;
};

export function ChatInput({ onSend, onCommand, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    isOpen: isPaletteOpen,
    query,
    filteredCommands,
    selectedIndex,
    setSelectedIndex,
    handleInputChange,
    handleKeyDown: handleSlashKeyDown,
    executeSelected,
    close: closePalette,
  } = useSlashCommands({
    onExecute: (cmd) => {
      onCommand(cmd);
      setInput("");
      closePalette();
    },
    onClose: () => {
      // If user escapes without selecting, clear the /
      setInput("");
    },
  });

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    handleInputChange(val);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isPaletteOpen) {
      handleSlashKeyDown(e, input);
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (input.trim() && !disabled) {
        onSend(input.trim());
        setInput("");
      }
    }
  };

  const wordCount = input.trim() ? input.trim().split(/\s+/).length : 0;

  return (
    <div className="border-t border-border px-9 py-3 flex-shrink-0">
      {/* Command palette */}
      {isPaletteOpen && (
        <CommandPalette
          commands={filteredCommands}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          onExecute={(cmd) => {
            onCommand(cmd);
            setInput("");
            closePalette();
          }}
        />
      )}

      <textarea
        ref={textareaRef}
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={3}
        placeholder="Respond to Meridian... (type / for commands)"
        className="w-full bg-card border border-border rounded-lg text-text-primary font-mono text-[15px] leading-[1.7] px-3.5 py-2.5 resize-none outline-none caret-amber focus:border-amber/25 placeholder:text-text-muted"
      />
      <div className="flex justify-between items-center mt-2">
        <span className="text-[10px] text-text-muted">
          {wordCount > 0 ? `${wordCount} words` : ""}
        </span>
        <div className="flex gap-2">
          {isPaletteOpen && (
            <span className="text-[9px] text-text-muted px-2 py-1">
              ↑↓ navigate · ↵ select · esc close
            </span>
          )}
          <button
            onClick={() => {
              if (input.trim() && !disabled) {
                onSend(input.trim());
                setInput("");
                closePalette();
              }
            }}
            disabled={!input.trim() || disabled}
            className="px-4 py-1.5 bg-card border border-border rounded-md text-[11px] font-medium tracking-[0.04em] text-text-muted disabled:cursor-not-allowed enabled:bg-amber enabled:border-amber enabled:text-bg enabled:cursor-pointer transition-all"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
