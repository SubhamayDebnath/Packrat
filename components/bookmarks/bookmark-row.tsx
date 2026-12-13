"use client";

import { memo, type CSSProperties } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Shortcut } from "@/components/ui/shortcut";
import { Favicon } from "@/components/bookmarks/favicon";
import { GroupDot } from "@/components/bookmarks/group-dot";
import { BookmarkMenuItems, contextPrims } from "@/components/bookmarks/bookmark-menu";
import {
  MoreMenu,
  RenameInput,
  useBookmarkItem,
} from "@/components/bookmarks/item-parts";
import { formatDate } from "@/lib/format";
import type { Bookmark, Group } from "@/types";

type Props = {
  bookmark: Bookmark;
  group?: Group;
  showGroup: boolean;
  /** Position on the page, used to stagger the entrance. */
  index: number;
};

export const BookmarkRow = memo(function BookmarkRow({
  bookmark,
  group,
  showGroup,
  index,
}: Props) {
  const { selectMode, selected, renaming, toggle, itemProps, linkProps } =
    useBookmarkItem(bookmark);
  const date = (
    <span suppressHydrationWarning className="text-muted-foreground tabular-nums">
      {formatDate(bookmark.createdAt)}
    </span>
  );

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <li
          {...itemProps}
          style={{ animationDelay: `${index * 25}ms` } as CSSProperties}
          className="group relative -mx-3 flex animate-in items-center rounded-xl px-4 py-3 transition-colors duration-300 fill-mode-backwards fade-in slide-in-from-bottom-2 hover:bg-muted has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring/50 data-[selected=true]:bg-muted"
        >
          {selectMode && (
            <span className="relative z-10 mr-3 flex shrink-0 animate-in items-center duration-200 zoom-in-50 fade-in">
              <Checkbox
                checked={selected}
                onCheckedChange={toggle}
                aria-label={`Select ${bookmark.title}`}
              />
            </span>
          )}

          <span className="mr-3 flex size-4 shrink-0 items-center justify-center">
            <Favicon bookmark={bookmark} />
          </span>

          <div className="min-w-0 flex-1">
            {renaming ? (
              <RenameInput bookmark={bookmark} />
            ) : (
              <a
                {...linkProps}
                className="flex min-w-0 items-baseline gap-2 outline-none after:absolute after:inset-0 after:content-['']"
              >
                <span className="truncate font-medium">{bookmark.title}</span>
                <span className="hidden truncate text-muted-foreground min-[400px]:inline">
                  {bookmark.domain}
                </span>
              </a>
            )}
            <div className="mt-0.5 flex items-center gap-2 text-xs sm:hidden">
              {date}
              {showGroup && group && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <GroupDot color={group.color} className="size-2" />
                  {group.name}
                </span>
              )}
            </div>
          </div>

          {showGroup && group && (
            <span className="mr-4 hidden max-w-28 shrink-0 items-center gap-1.5 truncate text-xs text-muted-foreground sm:flex">
              <GroupDot color={group.color} className="size-2" />
              <span className="truncate">{group.name}</span>
            </span>
          )}
          <span className="hidden shrink-0 sm:block">
            {selectMode ? (
              date
            ) : (
              <>
                <span className="group-hover:hidden group-has-[a:focus-visible]:hidden">
                  {date}
                </span>
                <Shortcut
                  keys={["mod", "enter"]}
                  className="hidden group-hover:flex group-has-[a:focus-visible]:flex"
                />
              </>
            )}
          </span>

          <div className="relative z-10 -mr-1 ml-1 sm:hidden">
            <MoreMenu bookmark={bookmark} />
          </div>
        </li>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <BookmarkMenuItems prims={contextPrims} bookmark={bookmark} />
      </ContextMenuContent>
    </ContextMenu>
  );
});
