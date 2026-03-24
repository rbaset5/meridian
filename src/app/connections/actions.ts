"use server";

import { dismissConnection } from "@/lib/db/queries";

export async function dismissConnectionAction(id: string) {
  await dismissConnection(id);
}
