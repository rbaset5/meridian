import { createOpenAI } from "@ai-sdk/openai";

const ollama = createOpenAI({
  apiKey: "ollama", // Ollama doesn't require a real key
  baseURL: "http://localhost:11434/v1",
});

export const SESSION_MODEL = ollama("qwen2.5:14b");
export const OBSERVER_MODEL = ollama("qwen2.5:14b");
