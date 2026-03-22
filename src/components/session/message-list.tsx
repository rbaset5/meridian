import type { UIMessage } from "ai";
import { MessageBubble } from "./message-bubble";

type MessageListProps = {
  messages: UIMessage[];
};

function extractText(msg: UIMessage): string {
  // v6: content lives in parts
  if (Array.isArray(msg.parts)) {
    return msg.parts
      .filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join("");
  }
  return "";
}

export function MessageList({ messages }: MessageListProps) {
  return (
    <div>
      {messages.map((msg) => {
        const content = extractText(msg);
        if (!content) return null;
        return (
          <MessageBubble
            key={msg.id}
            role={msg.role as "user" | "assistant"}
            content={content}
          />
        );
      })}
    </div>
  );
}
