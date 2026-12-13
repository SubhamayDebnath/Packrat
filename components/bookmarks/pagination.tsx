"use client";

import type { MouseEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function windowOf(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

type Props = {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
  onChange: (page: number) => void;
};

export function Pagination({ page, pages, hrefFor, onChange }: Props) {
  // Real links (open in a new tab works); a plain click switches without a reload.
  const link = (target: number) => ({
    href: hrefFor(target),
    onClick: (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      onChange(target);
    },
  });

  const arrow = (target: number, label: string, icon: ReactNode) =>
    target >= 1 && target <= pages ? (
      <Button asChild variant="ghost" size="icon-sm">
        <a {...link(target)} aria-label={label}>
          {icon}
        </a>
      </Button>
    ) : (
      <Button variant="ghost" size="icon-sm" disabled aria-label={label}>
        {icon}
      </Button>
    );

  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-1">
      {arrow(page - 1, "Previous page", <ChevronLeft />)}
      {windowOf(page, pages).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            asChild
            variant={item === page ? "outline" : "ghost"}
            size="icon-sm"
            className="w-auto min-w-8 px-2 tabular-nums"
          >
            <a
              {...link(item)}
              aria-current={item === page ? "page" : undefined}
              aria-label={`Page ${item}`}
            >
              {item}
            </a>
          </Button>
        ),
      )}
      {arrow(page + 1, "Next page", <ChevronRight />)}
    </nav>
  );
}
