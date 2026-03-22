"use client";

import { useEffect, useState, useTransition } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { loadGoalsAction, addGoalAction, deleteGoalAction } from "./actions";

type Goal = {
  id: string;
  text: string;
  category: string;
  is_active: boolean | null;
};

function GoalSection({
  title,
  category,
  goals,
  onAdd,
  onDelete,
}: {
  title: string;
  category: string;
  goals: Goal[];
  onAdd: (text: string, category: string) => void;
  onDelete: (id: string) => void;
}) {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onAdd(trimmed, category);
    setInput("");
  };

  return (
    <div className="mb-8">
      <div className="text-[9px] uppercase tracking-[0.12em] text-amber/60 mb-3 pb-2 border-b border-border">
        {title}
      </div>

      <div className="space-y-1.5 mb-3">
        {goals.length === 0 ? (
          <p className="text-[11px] text-text-muted italic pl-3">None yet.</p>
        ) : (
          goals.map((g) => (
            <div key={g.id} className="flex items-center gap-3 group pl-3">
              <span className="text-amber/40 text-[11px]">—</span>
              <span className="font-mono text-[13px] text-text-primary flex-1">{g.text}</span>
              <button
                onClick={() => onDelete(g.id)}
                className="text-[10px] text-text-muted opacity-0 group-hover:opacity-100 hover:text-psy transition-opacity"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      <div className="flex gap-2 pl-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder={`Add ${title.toLowerCase()}...`}
          className="flex-1 bg-transparent border-b border-border/50 focus:border-amber/40 outline-none font-mono text-[12px] text-text-primary placeholder:text-text-muted py-1 transition-colors"
        />
        <button
          onClick={handleAdd}
          className="text-[10px] uppercase tracking-[0.1em] text-text-muted hover:text-amber transition-colors px-2"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export default function HappinessPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    loadGoalsAction()
      .then((data) => setGoals(data as Goal[]))
      .catch(() => setGoals([]));
  }, []);

  const handleAdd = (text: string, category: string) => {
    const optimistic: Goal = {
      id: `temp-${Date.now()}`,
      text,
      category,
      is_active: true,
    };
    setGoals((prev) => [...prev, optimistic]);
    startTransition(async () => {
      await addGoalAction(text, category);
      const updated = await loadGoalsAction();
      setGoals(updated as Goal[]);
    });
  };

  const handleDelete = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    startTransition(async () => {
      await deleteGoalAction(id);
    });
  };

  const ingredients = goals.filter((g) => g.category === "ingredient");
  const goalItems = goals.filter((g) => g.category === "goal");

  return (
    <PageShell>
      <div className="px-9 py-8 max-w-[72ch]">
        <div className="mb-8">
          <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted mb-1">
            Personal Growth
          </div>
          <h1 className="font-display text-[28px] italic text-amber phosphor-glow">
            Happiness Recipe
          </h1>
          <p className="text-[12px] text-text-muted mt-2 leading-relaxed">
            What are the ingredients of a good day? What are you working toward?
          </p>
        </div>

        <GoalSection
          title="Ingredients"
          category="ingredient"
          goals={ingredients}
          onAdd={handleAdd}
          onDelete={handleDelete}
        />

        <GoalSection
          title="Goals"
          category="goal"
          goals={goalItems}
          onAdd={handleAdd}
          onDelete={handleDelete}
        />

        {isPending && (
          <div className="text-[9px] text-text-muted mt-4">Saving...</div>
        )}
      </div>
    </PageShell>
  );
}
