"use client";

import { useRef, type MouseEvent } from "react";
import { MoreHorizontal } from "lucide-react";
import { BookmarkMenuItems, dropdownPrims } from "@/components/bookmarks/bookmark-menu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useApp } from "@/stores/app-store";
import type { Bookmark } from "@/types";

/** Behaviour shared by the list row and the card, so both views act the same. */
export function useBookmarkItem(bookmark: Bookmark) {
  const selectMode = useApp((s) => s.selectMode);
  const selected = useApp((s) => s.selected.includes(bookmark.id));
  const renaming = useApp((s) => s.renamingId === bookmark.id);
  const setActive = useApp((s) => s.setActive);
  const toggleSelect = useApp((s) => s.toggleSelect);

  return {
    selectMode,
    selected,
    renaming,
    toggle: () => toggleSelect(bookmark.id),
    itemProps: {
      "data-selected": selected,
      onPointerEnter: () => setActive(bookmark.id),
      onPointerLeave: () => setActive(null),
      onFocus: () => setActive(bookmark.id),
      onBlur: () => setActive(null),
    },
    linkProps: {
      href: bookmark.url,
      target: "_blank",
      rel: "noopener noreferrer",
      onClick: (e: MouseEvent) => {
        if (!selectMode) return;
        e.preventDefault();
        toggleSelect(bookmark.id);
      },
    },
  };
}

export function RenameInput({
  bookmark,
  className,
}: {
  bookmark: Bookmark;
  className?: string;
}) {
  const setRenaming = useApp((s) => s.setRenaming);
  const renameBookmark = useApp((s) => s.renameBookmark);
  const done = useRef(false);

  function commit(value: string) {
    if (done.current) return;
    done.current = true;
    const title = value.trim();
    setRenaming(null);
    if (title && title !== bookmark.title) renameBookmark(bookmark.id, title);
  }

  return (
    <Input
      // The input mounts each time renaming starts.
      ref={(el) => {
        if (el) done.current = false;
      }}
      autoFocus
      defaultValue={bookmark.title}
      maxLength={200}
      aria-label="Bookmark title"
      className={cn("relative z-10 h-7 px-2", className)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => commit(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit(e.currentTarget.value);
        if (e.key === "Escape") {
          done.current = true;
          setRenaming(null);
        }
      }}
    />
  );
}

export function MoreMenu({ bookmark }: { bookmark: Bookmark }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`More actions for ${bookmark.title}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <BookmarkMenuItems prims={dropdownPrims} bookmark={bookmark} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
