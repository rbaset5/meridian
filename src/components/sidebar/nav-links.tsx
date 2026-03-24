"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Session" },
  { href: "/entries", label: "Entries" },
  { href: "/portrait", label: "Portrait" },
  { href: "/prompts", label: "Prompts" },
  { href: "/connections", label: "Connections" },
  { href: "/people", label: "People" },
  { href: "/happiness", label: "Happiness" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="space-y-0.5">
      {NAV_LINKS.map((link) => {
        const isActive = pathname === link.href || (link.href === "/" && pathname === "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] transition-colors rounded-md",
              isActive
                ? "text-amber"
                : "text-text-sec hover:text-text-primary"
            )}
          >
            <span className="text-amber/50 w-3">{isActive ? ">" : " "}</span>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
