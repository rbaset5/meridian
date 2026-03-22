"use client";

import { NavLinks } from "./nav-links";
import { EntryList } from "./entry-list";
import Link from "next/link";

type SidebarProps = {
  activeEntryId?: string | null;
  onEntrySelect?: (id: string) => void;
  onNewSession?: () => void;
};

export function Sidebar({ activeEntryId, onEntrySelect, onNewSession }: SidebarProps) {
  return (
    <aside className="w-[220px] flex-shrink-0 border-r border-border bg-surface flex flex-col h-full overflow-hidden">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4 border-b border-border">
        <Link href="/" className="block">
          <div className="font-display text-xl italic text-amber phosphor-glow leading-none">
            Meridian
          </div>
          <div className="text-[9px] text-text-muted uppercase tracking-[0.1em] mt-0.5">
            your thinking mirror
          </div>
        </Link>
      </div>

      {/* New Session button */}
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={onNewSession}
          className="w-full text-[10px] uppercase tracking-[0.1em] text-text-sec border border-border rounded-md px-3 py-1.5 hover:border-amber/40 hover:text-amber transition-colors text-left"
        >
          + New Session
        </button>
      </div>

      {/* Nav Links */}
      <div className="px-3 pb-3">
        <NavLinks />
      </div>

      {/* Divider */}
      <div className="px-3 pb-2">
        <div className="border-t border-border" />
        <div className="text-[9px] uppercase tracking-[0.1em] text-text-muted px-3 pt-3 pb-1">
          Recent
        </div>
      </div>

      {/* Entry List */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <EntryList
          activeEntryId={activeEntryId}
          onEntrySelect={onEntrySelect}
        />
      </div>
    </aside>
  );
}
