"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { COMMANDS, filterCommands, getCommand, parseCommand, Command } from "@/lib/slash-commands";

type UseSlashCommandsOptions = {
  onExecute: (command: Command) => void;
  onClose: () => void;
};

export function useSlashCommands({ onExecute, onClose }: UseSlashCommandsOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const filteredCommands = filterCommands(query);

  // Reset selection when filtered list changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredCommands]);

  const handleInputChange = useCallback(
    (value: string) => {
      if (value === "/") {
        setIsOpen(true);
        setQuery("");
        setSelectedIndex(0);
      } else if (value.startsWith("/")) {
        setIsOpen(true);
        setQuery(value.slice(1));
      } else {
        setIsOpen(false);
        setQuery("");
      }
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, currentInput: string) => {
      if (!isOpen) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filteredCommands.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        const cmd = filteredCommands[selectedIndex];
        if (cmd) {
          onExecute(cmd);
          setIsOpen(false);
          setQuery("");
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        setQuery("");
        onClose();
      }
    },
    [isOpen, filteredCommands, selectedIndex, onExecute, onClose]
  );

  const executeSelected = useCallback(() => {
    if (filteredCommands.length > 0) {
      onExecute(filteredCommands[selectedIndex]);
      setIsOpen(false);
      setQuery("");
    }
  }, [filteredCommands, selectedIndex, onExecute]);

  const executeByName = useCallback(
    (name: string) => {
      const cmd = getCommand(name);
      if (cmd) {
        onExecute(cmd);
        setIsOpen(false);
        setQuery("");
      }
    },
    [onExecute]
  );

  return {
    isOpen,
    query,
    filteredCommands,
    selectedIndex,
    setSelectedIndex,
    handleInputChange,
    handleKeyDown,
    executeSelected,
    executeByName,
    close: () => {
      setIsOpen(false);
      setQuery("");
    },
  };
}
