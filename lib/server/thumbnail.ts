import "server-only";
import sharp from "sharp";

const RASTER = new Set(["jpeg", "png", "webp", "gif", "avif", "heif"]);
const WEBP = { quality: 68, effort: 5, smartSubsample: true } as const;

export const THUMB_WIDTH = 640;
export const SMALL_WIDTH = 400;

/** Shrinks a preview image to a small WebP. SVG and non-images are refused. */
export async function makeThumbnail(input: Buffer): Promise<Buffer | null> {
  try {
    const image = sharp(input, { limitInputPixels: 40_000_000 });
    const { format } = await image.metadata();
    if (!format || !RASTER.has(format)) return null;
    return await image
      .rotate()
      .resize(THUMB_WIDTH, 336, { fit: "cover" })
      .webp(WEBP)
      .toBuffer();
  } catch {
    return null;
  }
}

/** The smaller copy for narrow cards, made from the stored thumbnail. */
export const shrinkThumbnail = (thumb: Uint8Array) =>
  sharp(thumb).resize(SMALL_WIDTH, 210).webp(WEBP).toBuffer();
