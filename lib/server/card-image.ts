import "server-only";
import type { Types } from "mongoose";
import { fetchImage } from "./metadata";
import { Bookmark } from "./models/bookmark";
import { makeThumbnail } from "./thumbnail";

/** Downloads a preview image, shrinks it and stores it on the bookmark. */
export async function buildCardImage(id: string | Types.ObjectId, source: string) {
  const original = await fetchImage(source);
  const thumb = original && (await makeThumbnail(original));
  if (thumb) {
    // Matching on the source means a slow, outdated download can't overwrite a newer one.
    await Bookmark.updateOne({ _id: id, ogImage: source }, { thumbData: thumb });
  }
  return thumb;
}
