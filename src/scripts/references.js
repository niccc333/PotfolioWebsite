/** Samantha's reference images, resized into Assets/web. */
export const references = Array.from(
  { length: 18 },
  (_, i) => `/web/ref-${String(i + 1).padStart(2, "0")}.webp`,
);

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
