/** Small string hash (FNV-1a), so a site always gets the same colours. */
function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * A multi-colour cover for links without a preview image.
 * Pure CSS: no request, no download, and it differs from site to site.
 */
export function gradientFor(seed: string) {
  const n = hash(seed);
  const hue = n % 360;
  const step = 45 + ((n >>> 9) % 50); // how far apart the colours sit
  const color = (turn: number, lightness: number) =>
    `oklch(${lightness} 0.17 ${(hue + step * turn) % 360})`;

  return [
    `radial-gradient(at 12% 18%, ${color(1, 0.78)} 0, transparent 55%)`,
    `radial-gradient(at 88% 12%, ${color(2, 0.7)} 0, transparent 55%)`,
    `radial-gradient(at 78% 92%, ${color(3, 0.74)} 0, transparent 60%)`,
    `linear-gradient(135deg, ${color(0, 0.58)}, ${color(2, 0.45)})`,
  ].join(", ");
}
