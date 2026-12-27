const REVEAL =
  "[data-reveal], [data-write], [data-lines], [data-rise], [data-stagger]";

/** Adds .is-in the first time an element scrolls into view; the CSS does the rest. */
export function initReveals() {
  // No inset margin: things at the very foot of a page could never scroll past one.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      // Hold a photo's entrance until it can be painted, so it never plays on an empty frame.
      const photos = [...entry.target.querySelectorAll("img")].map((img) => img.decode());
      Promise.allSettled(photos).then(() => entry.target.classList.add("is-in"));
    }
  });
  // Wait for the script font, so nothing is ever "written" in a fallback.
  const font = Promise.race([
    document.fonts.load('300 1em "Kapakana"').catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]);
  font.then(() => document.querySelectorAll(REVEAL).forEach((el) => observer.observe(el)));
}

/** Drifts [data-speed] elements against the scroll, relative to the viewport centre. */
export function initParallax() {
  const wide = matchMedia("(min-width: 761px)");
  const items = [...document.querySelectorAll("[data-speed]")].map((el) => ({
    el,
    speed: Number(el.dataset.speed),
    hero: Boolean(el.closest(".hero")),
    centre: 0,
  }));
  if (!items.length) return;

  const draw = () => {
    for (const { el, speed, hero, centre } of items) {
      // The hero is composed for scroll position 0, so it drifts from there.
      const distance = hero ? scrollY : scrollY + innerHeight / 2 - centre;
      el.style.translate = wide.matches ? `0 ${(distance * speed).toFixed(1)}px` : "";
    }
  };
  const measure = () => {
    for (const item of items) {
      item.el.style.translate = "";
      const box = item.el.getBoundingClientRect();
      item.centre = box.top + scrollY + box.height / 2;
    }
    draw();
  };

  measure();
  addEventListener("scroll", draw, { passive: true });
  new ResizeObserver(measure).observe(document.body);
}
