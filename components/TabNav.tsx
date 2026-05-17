"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import type { CalculatorTab } from "@/types";

const TABS: { id: CalculatorTab; href: string; label: string }[] = [
  { id: "llm", href: "/llm", label: "⬡ LLM Tokens" },
  { id: "compare", href: "/compare", label: "⇔ Compare" },
  { id: "video", href: "/video", label: "▶ AI Video" },
  { id: "image", href: "/image", label: "◈ Image / Upscale" },
];

export function TabNav() {
  const pathname = usePathname();

  return (
    <nav
      className="mb-6 flex overflow-x-auto rounded-lg border-[1.5px] border-[#d4cfc6] bg-white"
      aria-label="Calculator sections"
    >
      {TABS.map((tab) => {
        const active =
          pathname === tab.href || (tab.id === "llm" && pathname === "/");
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={cn(
              "min-w-[88px] flex-1 border-r border-[#d4cfc6] px-2 py-2.5 text-center font-mono text-[10px] tracking-[0.15em] uppercase whitespace-nowrap transition-colors last:border-r-0",
              active
                ? "bg-[#1a1a1a] text-white"
                : "text-[#888] hover:bg-[#ede9e1] hover:text-[#1a1a1a]",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
