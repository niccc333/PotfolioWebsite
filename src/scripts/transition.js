import { references, shuffle } from "./references.js";

// 0.3s in total: five pairs fill the screen in FILL ms, then the page changes
// and the view transition in base.css clears them.
const FILL = 220;
const COLUMNS = 5;
const CELLS = COLUMNS * 2;

/** Clicking through to another page floods the screen with references, two at a time. */
export function initTransition() {
  const overlay = document.createElement("div");
  overlay.className = "flood";
  overlay.setAttribute("aria-hidden", "true");

  const deal = () => {
    const pictures = shuffle(references).slice(0, CELLS);
    const cells = shuffle(pictures.map((_, i) => i));
    overlay.classList.remove("is-on");
    overlay.replaceChildren(
      ...pictures.map((src, i) => {
        const img = new Image();
        img.src = src;
        img.alt = "";
        img.style.setProperty("--col", cells[i] % COLUMNS);
        img.style.setProperty("--row", Math.floor(cells[i] / COLUMNS));
        img.style.setProperty("--tilt", `${(Math.random() * 8 - 4).toFixed(1)}deg`);
        return img;
      }),
    );
  };

  // Load the pictures after the page's own, so they are ready to appear instantly.
  const prepare = () => {
    deal();
    document.body.append(overlay);
  };
  if (document.readyState === "complete") prepare();
  else addEventListener("load", prepare, { once: true });

  // The browser's back button can restore this page mid-flood.
  addEventListener("pageshow", (event) => event.persisted && deal());

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.origin !== location.origin) return;
    if (link.pathname === location.pathname || !overlay.isConnected) return;

    event.preventDefault();
    if (overlay.classList.contains("is-on")) return;
    overlay.classList.add("is-on");
    [...overlay.children].forEach((img, i) => {
      setTimeout(() => img.classList.add("is-on"), Math.floor(i / 2) * (FILL / COLUMNS));
    });
    setTimeout(() => location.assign(link.href), FILL);
  });
}
