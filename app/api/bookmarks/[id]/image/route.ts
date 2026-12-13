import { NextResponse } from "next/server";
import { handler } from "@/lib/server/api";
import { getSessionUser } from "@/lib/server/auth";
import { buildCardImage } from "@/lib/server/card-image";
import { fetchOgImageUrl, normalizeUrl } from "@/lib/server/metadata";
import { Bookmark } from "@/lib/server/models/bookmark";
import { Group } from "@/lib/server/models/group";
import { shrinkThumbnail, SMALL_WIDTH } from "@/lib/server/thumbnail";
import { idSchema } from "@/lib/validators";

const missing = () =>
  new NextResponse(null, {
    status: 404,
    headers: { "Cache-Control": "private, max-age=3600" },
  });

const webp = async (bytes: Uint8Array, isOwner: boolean, small: boolean) =>
  new NextResponse(new Uint8Array(small ? await shrinkThumbnail(bytes) : bytes), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": isOwner
        ? "private, max-age=31536000, immutable"
        : "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });

/**
 * The card image. It is built the first time the owner sees the card, then stored,
 * so older and imported bookmarks get one too. The browser only ever talks to us.
 */
export const GET = handler({ auth: "none" }, async ({ req, params }) => {
  const small = req.nextUrl.searchParams.get("w") === String(SMALL_WIDTH);
  const id = idSchema.parse(params.id);
  const [bookmark, session] = await Promise.all([
    Bookmark.findById(id).select("+thumbData userId groupId url ogImage").lean(),
    getSessionUser(),
  ]);
  if (!bookmark) return missing();

  const isOwner = session?.id === String(bookmark.userId);
  if (!isOwner && !(await Group.exists({ _id: bookmark.groupId, isPublic: true }))) {
    return missing();
  }

  if (bookmark.thumbData) {
    // `.lean()` hands back a BSON Binary, not a Buffer.
    const raw = bookmark.thumbData as unknown as { buffer?: Uint8Array } | Uint8Array;
    return webp(
      raw instanceof Uint8Array ? raw : (raw.buffer ?? new Uint8Array()),
      isOwner,
      small,
    );
  }
  // Only the owner can trigger outbound requests.
  if (!isOwner) return missing();

  let source = bookmark.ogImage;
  if (source == null) {
    const url = normalizeUrl(bookmark.url);
    source = url ? await fetchOgImageUrl(url) : "";
    if (source !== undefined) {
      await Bookmark.updateOne({ _id: id }, { ogImage: source });
    }
  }
  if (!source) return missing();

  const thumb = await buildCardImage(id, source);
  return thumb ? webp(thumb, true, small) : missing();
});
