"use client";

import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar/sidebar";
import { createEntry } from "@/app/actions/entry";

export function PageShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleNewSession = async () => {
    const entry = await createEntry("session");
    router.push(`/?entryId=${entry.id}`);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar onNewSession={handleNewSession} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
