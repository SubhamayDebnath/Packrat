import { Types } from "mongoose";
import { randomBytes } from "node:crypto";
import { connectDB } from "./db";
import { Group } from "./models/group";
import { Bookmark } from "./models/bookmark";
import { toBookmark, toGroup } from "./serialize";
import { DEFAULT_GROUP_COLOR, DEFAULT_GROUP_NAME } from "@/lib/constants";

export const newShareId = () => randomBytes(12).toString("base64url");

export async function ensureDefaultGroup(userId: string | Types.ObjectId) {
  await connectDB();
  try {
    await Group.updateOne(
      { userId, isDefault: true },
      {
        $setOnInsert: {
          userId,
          name: DEFAULT_GROUP_NAME,
          color: DEFAULT_GROUP_COLOR,
          isDefault: true,
        },
      },
      { upsert: true },
    );
  } catch (error) {
    // A concurrent request created it first: the unique index makes that harmless.
    if ((error as { code?: number }).code !== 11000) throw error;
  }
}

export async function getHomeData(userId: string) {
  await connectDB();
  const findGroups = () =>
    Group.find({ userId }).sort({ isDefault: -1, createdAt: 1 }).lean();
  const [found, bookmarks] = await Promise.all([
    findGroups(),
    // Only the fields the page shows, so the payload stays small for big libraries.
    Bookmark.find({ userId })
      .select("groupId url title domain faviconVersion ogImage imageVersion createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .limit(5000)
      .lean(),
  ]);
  // The default group is only written when it is missing, not on every page load.
  let groups = found;
  if (!groups.some((g) => g.isDefault)) {
    await ensureDefaultGroup(userId);
    groups = await findGroups();
  }
  return { groups: groups.map(toGroup), bookmarks: bookmarks.map(toBookmark) };
}
