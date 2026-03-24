"use client";

import { useState } from "react";

export type CheckinPhase = "grateful" | "stress" | "looking_forward" | "go_deeper" | "done";

type CheckinAnswers = {
  grateful?: string;
  stress?: string;
  looking_forward?: string;
};

type UseCheckinReturn = {
  phase: CheckinPhase;
  answers: CheckinAnswers;
  currentPrompt: string;
  currentEmoji: string;
  handleAnswer: (answer: string) => void;
  handleGoDeeper: () => void;
  handleFinish: () => void;
  isComplete: boolean;
};

const PHASE_CONFIG: Record<CheckinPhase, { prompt: string; emoji: string }> = {
  grateful: {
    prompt: "What's something you're grateful for today?",
    emoji: "🌹",
  },
  stress: {
    prompt: "What's been a source of stress for you today?",
    emoji: "🥀",
  },
  looking_forward: {
    prompt: "What's something you're looking forward to?",
    emoji: "🌱",
  },
  go_deeper: {
    prompt: "Go deeper? (y/n)",
    emoji: "◆",
  },
  done: {
    prompt: "",
    emoji: "",
  },
};

const NEXT_PHASE: Partial<Record<CheckinPhase, CheckinPhase>> = {
  grateful: "stress",
  stress: "looking_forward",
  looking_forward: "go_deeper",
  go_deeper: "done",
};

export function useCheckin(): UseCheckinReturn {
  const [phase, setPhase] = useState<CheckinPhase>("grateful");
  const [answers, setAnswers] = useState<CheckinAnswers>({});

  const handleAnswer = (answer: string) => {
    setAnswers((prev) => ({ ...prev, [phase]: answer }));
    const nextPhase = NEXT_PHASE[phase];
    if (nextPhase) {
      setPhase(nextPhase);
    }
  };

  const handleGoDeeper = () => {
    // Transition to full conversation - signal to parent to switch mode
    setPhase("done");
  };

  const handleFinish = () => {
    setPhase("done");
  };

  const config = PHASE_CONFIG[phase];

  return {
    phase,
    answers,
    currentPrompt: config.prompt,
    currentEmoji: config.emoji,
    handleAnswer,
    handleGoDeeper,
    handleFinish,
    isComplete: phase === "done",
  };
}
