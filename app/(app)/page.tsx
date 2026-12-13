import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
import { GROUP_COOKIE, VIEW_COOKIE } from "@/lib/constants";
import { getSessionUser } from "@/lib/server/auth";
import { getHomeData } from "@/lib/server/data";
import { parsePage } from "@/lib/visible";
import { AppStoreProvider } from "@/stores/app-store";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; group?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { q, page, group } = await searchParams;
  const { groups, bookmarks } = await getHomeData(user.id);
  const jar = await cookies();
  const wanted = group ?? jar.get(GROUP_COOKIE)?.value;
  const currentGroupId = groups.find((g) => g.id === wanted)?.id ?? groups[0].id;

  return (
    <AppStoreProvider
      init={{
        user: { ...user, createdAt: user.createdAt.toISOString() },
        groups,
        bookmarks,
        currentGroupId,
        query: (q ?? "").slice(0, 200),
        page: parsePage(page),
        view: jar.get(VIEW_COOKIE)?.value === "card" ? "card" : "list",
      }}
    >
      <Dashboard />
    </AppStoreProvider>
  );
}
