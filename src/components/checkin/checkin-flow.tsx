"use client";

import { useState } from "react";
import { useCheckin } from "@/hooks/use-checkin";

type CheckinFlowProps = {
  onGoDeeper: (answers: { grateful: string; stress: string; looking_forward: string }) => void;
  onFinish: () => void;
};

export function CheckinFlow({ onGoDeeper, onFinish }: CheckinFlowProps) {
  const {
    phase,
    answers,
    currentPrompt,
    currentEmoji,
    handleAnswer,
    handleGoDeeper: checkinGoDeeper,
    handleFinish: checkinFinish,
  } = useCheckin();

  const [input, setInput] = useState("");

  const handleSubmit = () => {
    if (!input.trim()) return;

    if (phase === "go_deeper") {
      if (input.toLowerCase() === "y" || input.toLowerCase() === "yes") {
        checkinGoDeeper();
        onGoDeeper({
          grateful: answers.grateful ?? "",
          stress: answers.stress ?? "",
          looking_forward: answers.looking_forward ?? "",
        });
      } else {
        checkinFinish();
        onFinish();
      }
      setInput("");
      return;
    }

    handleAnswer(input.trim());
    setInput("");
  };

  if (phase === "done") {
    return null; // Parent will handle switching modes
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-9 py-8">
      <div className="w-full max-w-terminal space-y-6">
        {/* Phase indicator */}
        <div className="text-center">
          <span className="text-3xl">{currentEmoji}</span>
        </div>

        {/* Prompt */}
        <div className="text-center">
          <p className="text-[16px] text-text-primary leading-relaxed">
            {currentPrompt}
          </p>
        </div>

        {/* Input */}
        {phase !== "go_deeper" ? (
          <div className="space-y-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  handleSubmit();
                }
              }}
              placeholder="Type your answer..."
              autoFocus
              className="w-full bg-card border border-border rounded-lg text-text-primary font-mono text-[15px] leading-relaxed px-4 py-3 resize-none outline-none caret-amber focus:border-amber/25 placeholder:text-text-muted min-h-[80px]"
            />
            <div className="flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={!input.trim()}
                className="px-6 py-2 bg-amber text-bg text-[12px] rounded-md hover:bg-amber/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Continue →
              </button>
            </div>
          </div>
        ) : (
          /* Go deeper y/n */
          <div className="flex justify-center gap-4">
            <button
              onClick={() => {
                setInput("y");
                handleSubmit();
              }}
              className="px-8 py-2 border border-green text-green text-[12px] rounded-md hover:bg-green/10 transition-all"
            >
              Yes — go deeper
            </button>
            <button
              onClick={() => {
                setInput("n");
                handleSubmit();
              }}
              className="px-8 py-2 border border-border text-text-sec text-[12px] rounded-md hover:bg-surface transition-all"
            >
              Finish
            </button>
          </div>
        )}

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 pt-4">
          {(["grateful", "stress", "looking_forward"] as const).map((p, i) => {
            const phases = ["grateful", "stress", "looking_forward", "go_deeper"];
            const currentIdx = phases.indexOf(phase);
            const isComplete = currentIdx > i;
            const isCurrent = currentIdx === i;
            return (
              <div
                key={p}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  isComplete
                    ? "bg-amber"
                    : isCurrent
                    ? "bg-amber/40"
                    : "bg-border"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
