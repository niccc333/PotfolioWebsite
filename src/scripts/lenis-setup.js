import Lenis from "lenis";

/** Smooth scrolling, including same-page links. `film` resolves anchors inside the sideways strip. */
export function initLenis(film) {
  const lenis = new Lenis({ autoRaf: true });

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, "", link.hash);
    lenis.scrollTo(film?.offsetFor(target) ?? target, { duration: 1.6 });
  });

  // Arriving on (or going back to) a link into the strip needs the same lookup.
  const jumpToHash = () => {
    const target = document.getElementById(location.hash.slice(1));
    const offset = target && film?.offsetFor(target);
    if (offset != null) lenis.scrollTo(offset, { immediate: true });
  };
  addEventListener("load", jumpToHash);
  addEventListener("popstate", jumpToHash);

  return lenis;
}
