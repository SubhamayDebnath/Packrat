"use client";

import { memo, useState, type CSSProperties } from "react";
import { BookmarkMenuItems, contextPrims } from "@/components/bookmarks/bookmark-menu";
import { Favicon } from "@/components/bookmarks/favicon";
import { GroupDot } from "@/components/bookmarks/group-dot";
import {
  MoreMenu,
  RenameInput,
  useBookmarkItem,
} from "@/components/bookmarks/item-parts";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { formatDate } from "@/lib/format";
import { gradientFor } from "@/lib/gradient";
import { cn } from "@/lib/utils";
import type { Bookmark, Group } from "@/types";

type Props = {
  bookmark: Bookmark;
  group?: Group;
  showGroup: boolean;
  index: number;
};

/** The preview image. Links without one get their own multi-colour cover. */
function CardImage({ bookmark, eager }: { bookmark: Bookmark; eager: boolean }) {
  const [state, setState] = useState<"loading" | "loaded" | "failed">(
    bookmark.image < 0 ? "failed" : "loading",
  );

  const src = `/api/bookmarks/${bookmark.id}/image?v=${bookmark.image}`;

  return (
    <div className="relative aspect-[40/21] overflow-hidden bg-muted">
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105",
          state === "loading" && "animate-pulse",
        )}
        style={
          state === "failed"
            ? { backgroundImage: gradientFor(bookmark.domain) }
            : undefined
        }
      >
        {/* A solid chip keeps the icon readable on any colour. */}
        <span className="flex size-12 items-center justify-center rounded-xl bg-background/85 shadow-sm">
          <Favicon bookmark={bookmark} className="size-6" />
        </span>
      </div>
      {state !== "failed" && (
        // eslint-disable-next-line @next/next/no-img-element -- already resized and same-origin
        <img
          // An image can finish before React attaches onLoad, so check on mount too.
          ref={(el) => {
            if (el?.complete) setState(el.naturalWidth ? "loaded" : "failed");
          }}
          // The browser picks the smallest file that is sharp enough for this screen.
          srcSet={`${src}&w=400 400w, ${src} 640w`}
          sizes="(min-width: 1152px) 214px, (min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
          src={src}
          fetchPriority={eager ? "high" : "auto"}
          alt=""
          width={640}
          height={336}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setState("loaded")}
          onError={() => setState("failed")}
          className={cn(
            "relative size-full object-cover transition duration-300 group-hover:scale-[1.03]",
            state === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </div>
  );
}

export const BookmarkCard = memo(function BookmarkCard({
  bookmark,
  group,
  showGroup,
  index,
}: Props) {
  const { selectMode, selected, renaming, toggle, itemProps, linkProps } =
    useBookmarkItem(bookmark);

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <li
          {...itemProps}
          style={{ animationDelay: `${index * 30}ms` } as CSSProperties}
          className="group animate-in duration-300 fill-mode-backwards fade-in slide-in-from-bottom-2"
        >
          <Card className="relative h-full gap-0 py-0 transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:ring-foreground/20 group-data-[selected=true]:ring-2 group-data-[selected=true]:ring-foreground/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
            <CardImage
              key={`${bookmark.id}-${bookmark.image}`}
              bookmark={bookmark}
              eager={index < 5}
            />
            <CardContent className="flex-1 gap-1.5 px-3 py-3">
              {renaming ? (
                <RenameInput bookmark={bookmark} />
              ) : (
                <CardTitle className="line-clamp-2 min-h-10 text-sm leading-5">
                  <a
                    {...linkProps}
                    title={bookmark.title}
                    className="outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    {bookmark.title}
                  </a>
                </CardTitle>
              )}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Favicon bookmark={bookmark} className="size-3.5" />
                <span className="min-w-0 flex-1 truncate">{bookmark.domain}</span>
                <span suppressHydrationWarning className="shrink-0 tabular-nums">
                  {formatDate(bookmark.createdAt)}
                </span>
              </div>
              {showGroup && group && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <GroupDot color={group.color} className="size-2" />
                  <span className="truncate">{group.name}</span>
                </div>
              )}
            </CardContent>

            {selectMode && (
              <span className="absolute top-2 left-2 z-10 flex animate-in rounded-[5px] bg-background duration-200 zoom-in-50 fade-in">
                <Checkbox
                  checked={selected}
                  onCheckedChange={toggle}
                  aria-label={`Select ${bookmark.title}`}
                />
              </span>
            )}
            {/* Always visible on touch screens; on hover or keyboard focus elsewhere. */}
            <div className="absolute top-2 right-2 z-10 rounded-lg bg-background/85 transition-opacity focus-within:opacity-100 has-[[data-state=open]]:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 pointer-coarse:opacity-100">
              <MoreMenu bookmark={bookmark} />
            </div>
          </Card>
        </li>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <BookmarkMenuItems prims={contextPrims} bookmark={bookmark} />
      </ContextMenuContent>
    </ContextMenu>
  );
});
