export type Command = {
  name: string;
  description: string;
  type: "session" | "entry" | "navigation" | "system";
  action?: () => void;
};

export const COMMANDS: Command[] = [
  // Session
  { name: "new", description: "Start a new session", type: "session" },
  { name: "close", description: "Close session and run reflection pipeline", type: "session" },
  // Entry modes
  { name: "write", description: "Freewrite — no prompt, just cursor", type: "entry" },
  { name: "checkin", description: "Structured daily check-in (3 prompts)", type: "entry" },
  { name: "morning", description: "Morning reflection", type: "entry" },
  { name: "noon", description: "Midday check-in", type: "entry" },
  { name: "evening", description: "Evening reflection", type: "entry" },
  { name: "guided", description: "Choose from 5 personalized prompts", type: "entry" },
  { name: "random", description: "Shuffle through prompts one at a time", type: "entry" },
  { name: "ask", description: "Ask Meridian about yourself", type: "entry" },
  // Navigation
  { name: "council", description: "View the 16-member council", type: "navigation" },
  { name: "portrait", description: "Go to Portrait", type: "navigation" },
  { name: "entries", description: "Go to Entries", type: "navigation" },
  { name: "connections", description: "Go to Connections", type: "navigation" },
  { name: "people", description: "Go to People", type: "navigation" },
  { name: "prompts", description: "Go to Prompt Library", type: "navigation" },
  { name: "happiness", description: "Go to Happiness Recipe", type: "navigation" },
  // System
  { name: "rebuild", description: "Full Observer re-analysis", type: "system" },
  { name: "help", description: "Show all commands", type: "system" },
];

export function parseCommand(input: string): { name: string; args: string } | null {
  if (!input.startsWith("/")) return null;
  const rest = input.slice(1).trim();
  const spaceIdx = rest.indexOf(" ");
  if (spaceIdx === -1) {
    return { name: rest.toLowerCase(), args: "" };
  }
  return {
    name: rest.slice(0, spaceIdx).toLowerCase(),
    args: rest.slice(spaceIdx + 1),
  };
}

export function filterCommands(query: string): Command[] {
  if (!query) return COMMANDS;
  const q = query.toLowerCase();
  return COMMANDS.filter(
    (cmd) =>
      cmd.name.includes(q) ||
      cmd.description.toLowerCase().includes(q)
  );
}

export function getCommand(name: string): Command | undefined {
  return COMMANDS.find((cmd) => cmd.name === name.toLowerCase());
}
