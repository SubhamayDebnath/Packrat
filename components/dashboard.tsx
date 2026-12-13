"use client";

import { Navbar } from "@/components/layout/navbar";
import { SearchBar } from "@/components/bookmarks/search-bar";
import { BookmarkList } from "@/components/bookmarks/bookmark-list";
import { SelectionBar } from "@/components/bookmarks/selection-bar";
import { Hotkeys } from "@/components/bookmarks/hotkeys";
import { LazyDialogs } from "@/components/dialogs/lazy-dialogs";

export function Dashboard() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-40">
        <SearchBar />
        <BookmarkList />
      </main>
      <SelectionBar />
      <Hotkeys />
      <LazyDialogs />
    </>
  );
}
