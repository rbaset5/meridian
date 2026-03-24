"use server";

import { getGoals, upsertGoal, deleteGoal } from "@/lib/db/queries";

export async function loadGoalsAction() {
  return getGoals();
}

export async function addGoalAction(text: string, category: string) {
  await upsertGoal({ text, category });
}

export async function deleteGoalAction(id: string) {
  await deleteGoal(id);
}
