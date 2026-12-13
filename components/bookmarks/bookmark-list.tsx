"use client";

import { useEffect, useMemo } from "react";
import { BookmarkCard } from "@/components/bookmarks/bookmark-card";
import { BookmarkRow } from "@/components/bookmarks/bookmark-row";
import { EmptyState } from "@/components/bookmarks/empty-state";
import { Pagination } from "@/components/bookmarks/pagination";
import { filterBookmarks, pageCount, pageSlice } from "@/lib/visible";
import { pageHref, useApp } from "@/stores/app-store";

export function BookmarkList() {
  const bookmarks = useApp((s) => s.bookmarks);
  const groups = useApp((s) => s.groups);
  const currentId = useApp((s) => s.currentGroupId);
  const query = useApp((s) => s.query);
  const page = useApp((s) => s.page);
  const setPage = useApp((s) => s.setPage);
  const view = useApp((s) => s.view);

  const groupById = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const filtered = useMemo(
    () => filterBookmarks(bookmarks, groups, currentId, query),
    [bookmarks, groups, currentId, query],
  );
  const pages = pageCount(filtered.length);
  const current = Math.min(page, pages);

  // Deleting the last item on a page, or opening a stale ?page= URL, lands on the nearest real page.
  useEffect(() => {
    if (page !== current) setPage(current, { replace: true });
  }, [page, current, setPage]);

  if (!filtered.length) return <EmptyState query={query.trim()} />;

  const Item = view === "card" ? BookmarkCard : BookmarkRow;

  function goTo(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section aria-label="Bookmarks" className="mt-4">
      {/* A new key replays the entrance when the page, group or view changes. */}
      <ul
        key={`${view}-${currentId}-${current}`}
        className={
          view === "card"
            ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            : "flex flex-col"
        }
      >
        {pageSlice(filtered, current).map((b, index) => (
          <Item
            key={b.id}
            index={index}
            bookmark={b}
            group={groupById.get(b.groupId)}
            showGroup={!!query.trim()}
          />
        ))}
      </ul>
      {pages > 1 && (
        <Pagination
          page={current}
          pages={pages}
          hrefFor={(n) => pageHref({ query, page: n, currentGroupId: currentId })}
          onChange={goTo}
        />
      )}
    </section>
  );
}
