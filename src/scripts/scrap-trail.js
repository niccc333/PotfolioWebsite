import { references, shuffle } from "./references.js";

const STEP = 130; // px of pointer travel between scraps
const LIFE = 1100; // ms

/** On the about page, moving the pointer over the headshot scatters reference images that fade away. */
export function initScrapTrail() {
  const headshot = document.querySelector(".about__headshot");
  if (!headshot || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const layer = document.createElement("div");
  layer.className = "about__trail";
  layer.setAttribute("aria-hidden", "true");
  headshot.after(layer);

  const pictures = shuffle(references).map((src) => {
    const img = new Image();
    img.src = src;
    return img;
  });
  let next = 0;
  let last = null;

  headshot.addEventListener("pointerleave", () => (last = null));
  headshot.addEventListener("pointermove", ({ clientX: x, clientY: y }) => {
    if (last && Math.hypot(x - last.x, y - last.y) < STEP) return;
    const first = !last;
    last = { x, y };
    if (first) return;

    const img = pictures[next++ % pictures.length].cloneNode();
    img.alt = "";
    img.className = "scrap scrap--trail";
    const box = layer.getBoundingClientRect();
    img.style.left = `${x - box.left}px`;
    img.style.top = `${y - box.top}px`;
    layer.append(img);

    const tilt = Math.random() * 24 - 12;
    const pose = (scale, turn = tilt, dy = -50) =>
      `translate(-50%, ${dy}%) rotate(${turn}deg) scale(${scale})`;
    img.animate(
      [
        { opacity: 0, transform: pose(0.7) },
        { opacity: 1, transform: pose(1), offset: 0.15 },
        { opacity: 1, transform: pose(1), offset: 0.65 },
        { opacity: 0, transform: pose(0.95, tilt * 1.4, -40) },
      ],
      { duration: LIFE, easing: "ease-out" },
    ).onfinish = () => img.remove();
  });
}
