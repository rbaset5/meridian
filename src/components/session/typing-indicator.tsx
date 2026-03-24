export function TypingIndicator() {
  return (
    <div className="flex gap-1 pl-3.5 border-l-2 border-amber-dim py-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1 w-1 rounded-full bg-amber typing-dot"
          style={{ animationDelay: `${i * 0.22}s` }}
        />
      ))}
    </div>
  );
}
