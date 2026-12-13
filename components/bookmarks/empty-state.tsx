"use client";

import { Bookmark, SearchX } from "lucide-react";

export function EmptyState({ query }: { query: string }) {
  const Icon = query ? SearchX : Bookmark;
  return (
    <div className="flex animate-in flex-col items-center gap-1 pt-20 text-center duration-300 fade-in slide-in-from-bottom-2">
      <Icon
        className="size-7 animate-in fill-current text-foreground/80 duration-300 zoom-in-75"
        strokeWidth={query ? 1.75 : 0}
      />
      {query ? (
        <>
          <p className="mt-2 max-w-full truncate font-medium">No results for “{query}”</p>
          <p className="text-muted-foreground">
            Try a different title, link or group name.
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 font-medium">No bookmarks here</p>
          <p className="text-muted-foreground">Add some cool links to get started</p>
        </>
      )}
    </div>
  );
}
