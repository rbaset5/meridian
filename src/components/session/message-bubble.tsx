import ReactMarkdown from "react-markdown";

type MessageBubbleProps = {
  role: "user" | "assistant";
  content: string;
};

export function MessageBubble({ role, content }: MessageBubbleProps) {
  if (role === "assistant") {
    return (
      <div className="mb-6">
        <div className="text-[9px] uppercase tracking-[0.12em] text-amber/70 mb-2">
          Meridian
        </div>
        <div className="pl-3.5 border-l-2 border-amber-dim">
          <div className="font-mono text-[15px] leading-[1.9] text-ai prose-crt">
            <ReactMarkdown
              components={{
                p: ({ children }) => (
                  <p className="mb-3 last:mb-0">{children}</p>
                ),
                strong: ({ children }) => (
                  <strong className="text-amber font-semibold">{children}</strong>
                ),
                em: ({ children }) => (
                  <em className="text-text-primary/80 italic">{children}</em>
                ),
                code: ({ children }) => (
                  <code className="text-amber/90 bg-amber/5 px-1 rounded text-[13px]">
                    {children}
                  </code>
                ),
                ul: ({ children }) => (
                  <ul className="list-none mb-3 space-y-1">{children}</ul>
                ),
                li: ({ children }) => (
                  <li className="before:content-['—'] before:mr-2 before:text-amber/50">
                    {children}
                  </li>
                ),
                hr: () => (
                  <hr className="border-amber/20 my-4" />
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="text-[9px] uppercase tracking-[0.12em] text-text-muted mb-2">
        You
      </div>
      <div className="font-mono text-[15.5px] leading-[1.85] text-text-primary whitespace-pre-wrap">
        {content}
      </div>
    </div>
  );
}
