"use client";

import { useState } from "react";
import { type EntryAnalysis } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

type ReflectionCardProps = {
  analysis: EntryAnalysis;
  tags?: string[];
  topics?: string[];
  onTagsChange?: (tags: string[]) => void;
  onTopicsChange?: (topics: string[]) => void;
  onClose?: () => void;
};

const EMOTION_PILLS = [
  "anxious", "calm", "confused", "clear", "grateful", "frustrated",
  "hopeful", "doubtful", "excited", "restless", "content", "uncertain",
];

export function ReflectionCard({
  analysis,
  tags = [],
  topics = [],
  onTagsChange,
  onTopicsChange,
  onClose,
}: ReflectionCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="border border-amber/30 bg-card rounded-lg overflow-hidden">
      {/* Header */}
      <div className="border-b border-amber/20 px-6 py-3 bg-amber-dim">
        <div className="text-[9px] uppercase tracking-[0.12em] text-amber/70">
          Entry Reflection
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Title */}
        {analysis.title && (
          <div className="font-display text-xl italic text-text-primary">
            {analysis.title}
          </div>
        )}

        {/* Tags */}
        <div>
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-2">
            Emotions
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(tags.length > 0 ? tags : analysis.tags || []).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-amber/10 border border-amber/20 rounded-full text-[10px] text-amber"
              >
                {tag}
              </span>
            ))}
            {isEditing && onTagsChange && (
              <button
                onClick={() => setIsEditing(false)}
                className="px-2 py-0.5 text-[10px] text-text-muted hover:text-text-sec"
              >
                + edit
              </button>
            )}
          </div>
        </div>

        {/* Reflection */}
        {analysis.reflection && (
          <div className="border-l-2 border-amber-dim pl-4">
            <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
              Reflection
            </div>
            <p className="text-[13px] text-text-primary leading-relaxed italic">
              {analysis.reflection}
            </p>
          </div>
        )}

        {/* Key Insight */}
        {analysis.key_insight && (
          <div>
            <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
              Key Insight
            </div>
            <p className="text-[13px] text-amber leading-relaxed font-medium">
              {analysis.key_insight}
            </p>
          </div>
        )}

        {/* External Quote */}
        {analysis.external_quote && (
          <div className="border-t border-border pt-4">
            <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
              Quote
            </div>
            <blockquote className="text-[12px] text-text-sec italic">
              &ldquo;{analysis.external_quote}&rdquo;
              {analysis.quote_attribution && (
                <span className="text-[10px] text-text-muted ml-2">
                  — {analysis.quote_attribution}
                </span>
              )}
            </blockquote>
          </div>
        )}

        {/* Proverb */}
        {analysis.proverb && (
          <div className="border-t border-border pt-4">
            <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
              Proverb
            </div>
            <p className="text-[12px] text-text-sec italic">
              {analysis.proverb}
              {analysis.proverb_attribution && (
                <span className="text-[10px] text-text-muted ml-2">
                  — {analysis.proverb_attribution}
                </span>
              )}
            </p>
          </div>
        )}

        {/* Active Voices */}
        {(analysis.active_philosopher || analysis.active_psych || analysis.active_advisor) && (
          <div className="border-t border-border pt-4">
            <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-2">
              Active Voices
            </div>
            <div className="space-y-1.5">
              {analysis.active_philosopher && (
                <div className="text-[11px]">
                  <span className="text-phil">█ {analysis.active_philosopher.name}:</span>{" "}
                  <span className="text-text-sec italic">{analysis.active_philosopher.insight}</span>
                </div>
              )}
              {analysis.active_psych && (
                <div className="text-[11px]">
                  <span className="text-psy">█ {analysis.active_psych.name}:</span>{" "}
                  <span className="text-text-sec italic">{analysis.active_psych.insight}</span>
                </div>
              )}
              {analysis.active_advisor && (
                <div className="text-[11px]">
                  <span className="text-adv">█ {analysis.active_advisor.name}:</span>{" "}
                  <span className="text-text-sec italic">{analysis.active_advisor.insight}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Topics */}
        <div>
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1.5">
            Topics
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(topics.length > 0 ? topics : analysis.topics || []).map((topic) => (
              <span
                key={topic}
                className="px-2 py-0.5 bg-green/10 border border-green/20 rounded-full text-[10px] text-green"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      {onClose && (
        <div className="border-t border-border px-6 py-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-amber text-bg text-[11px] rounded-md hover:bg-amber/90 transition-colors"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}
