"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useMemo, useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "@/hooks/use-session";
import { MessageList } from "@/components/session/message-list";
import { ChatInput } from "@/components/session/chat-input";
import { TypingIndicator } from "@/components/session/typing-indicator";
import { Sidebar } from "@/components/sidebar/sidebar";
import { CheckinFlow } from "@/components/checkin/checkin-flow";
import { Command } from "@/lib/slash-commands";
import { closeEntry } from "@/app/actions/entry";
import { StaleEntryBanner } from "@/components/session/stale-entry-banner";

// Separate component keyed on entryId so chat resets on navigation
function ChatSession({
  currentEntryId,
  entryType,
}: {
  currentEntryId: string;
  entryType: string;
}) {
  const router = useRouter();
  const { startNewSession } = useSession();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [checkinAnswers, setCheckinAnswers] = useState<{
    grateful: string;
    stress: string;
    looking_forward: string;
  } | null>(null);
  const [isClosed, setIsClosed] = useState(false);

  const isCheckinMode = entryType === "checkin" && !checkinAnswers;

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `/api/chat?entryId=${currentEntryId}&entryType=${entryType}`,
      }),
    [currentEntryId, entryType]
  );

  const { messages, sendMessage, status } = useChat({ transport });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, status]);

  const handleSend = (text: string) => {
    sendMessage({ text });
  };

  const handleCommand = async (cmd: Command) => {
    switch (cmd.name) {
      case "portrait":
        router.push("/portrait");
        break;
      case "entries":
        router.push("/entries");
        break;
      case "connections":
        router.push("/connections");
        break;
      case "people":
        router.push("/people");
        break;
      case "prompts":
        router.push("/prompts");
        break;
      case "happiness":
        router.push("/happiness");
        break;
      case "new": {
        const entry = await startNewSession("session");
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "council":
        router.push("/council");
        break;
      case "close": {
        sendMessage({ text: "[CLOSE_SESSION]" });
        if (currentEntryId) await closeEntry(currentEntryId);
        setIsClosed(true);
        break;
      }
      case "random": {
        const entry = await startNewSession("random");
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "morning":
      case "noon":
      case "evening": {
        const entry = await startNewSession(cmd.name);
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "checkin": {
        const entry = await startNewSession("checkin");
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "write": {
        const entry = await startNewSession("freewrite");
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "guided": {
        const entry = await startNewSession("guided");
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "ask": {
        const entry = await startNewSession("ask");
        if (entry) router.push(`/?entryId=${entry.id}`);
        break;
      }
      case "help":
        sendMessage({
          text: "Available commands: /new /close /write /checkin /morning /noon /evening /guided /random /ask /council /portrait /entries /people /prompts /happiness /rebuild /help",
        });
        break;
      case "rebuild":
        router.push("/portrait?rebuild=true");
        break;
      default:
        break;
    }
  };

  const handleCheckinGoDeeper = (answers: {
    grateful: string;
    stress: string;
    looking_forward: string;
  }) => {
    setCheckinAnswers(answers);
    // Collapse into single message to avoid race conditions
    sendMessage({
      text: `Check-in summary:\nGrateful: ${answers.grateful}\nStress: ${answers.stress}\nLooking forward: ${answers.looking_forward}\n\nI'd like to go deeper on what surfaced for me.`,
    });
  };

  const handleCheckinFinish = async () => {
    setCheckinAnswers({ grateful: "", stress: "", looking_forward: "" });
    if (currentEntryId) {
      await closeEntry(currentEntryId);
      sendMessage({ text: "[CLOSE_SESSION]" });
    }
  };

  if (isCheckinMode) {
    return (
      <CheckinFlow
        onGoDeeper={handleCheckinGoDeeper}
        onFinish={handleCheckinFinish}
      />
    );
  }

  if (isClosed) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-9">
        <div className="max-w-[48ch] text-center space-y-6">
          <div className="text-amber/60 font-display text-[22px] italic">Session closed.</div>
          <p className="font-mono text-[13px] text-text-muted leading-relaxed">
            The Observer is running analysis in the background — reflection, themes, and a carry-forward will be ready shortly.
          </p>
          <p className="font-mono text-[11px] text-text-muted">
            Find it in{" "}
            <a href="/entries" className="text-amber/70 hover:text-amber underline underline-offset-2">
              /entries
            </a>{" "}
            once complete.
          </p>
          <button
            onClick={async () => {
              const entry = await startNewSession("session");
              if (entry) router.push(`/?entryId=${entry.id}`);
            }}
            className="mt-4 px-6 py-2 border border-amber/30 text-amber text-[11px] uppercase tracking-[0.1em] rounded-md hover:bg-amber/10 transition-colors"
          >
            Start New Session
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-border px-9 py-4 flex-shrink-0">
        <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </div>
        <div className="font-display text-[19px] italic text-text-primary capitalize">
          {entryType === "session" ? "Session" : entryType}
        </div>
      </div>

      <StaleEntryBanner />
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-9 pt-5 pb-2">
        <MessageList messages={messages} />
        {(status === "streaming" || status === "submitted") && <TypingIndicator />}
      </div>

      <ChatInput
        onSend={handleSend}
        onCommand={handleCommand}
        disabled={status === "streaming" || status === "submitted"}
      />
    </main>
  );
}

function SessionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlEntryId = searchParams.get("entryId");
  const { entryId, entryType, isLoading, startNewSession } = useSession();

  const currentEntryId = urlEntryId || entryId;

  const handleNewSession = async () => {
    const entry = await startNewSession("session");
    if (entry) router.push(`/?entryId=${entry.id}`);
  };

  if (isLoading || !currentEntryId) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="block-cursor text-amber" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        activeEntryId={currentEntryId}
        onNewSession={handleNewSession}
      />
      {/* key ensures chat resets when navigating to a different entry */}
      <ChatSession
        key={currentEntryId}
        currentEntryId={currentEntryId}
        entryType={entryType}
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <span className="block-cursor text-amber" />
        </div>
      }
    >
      <SessionContent />
    </Suspense>
  );
}
