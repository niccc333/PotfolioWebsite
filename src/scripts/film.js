/** Pins the personal shoots and runs them sideways as the page scrolls. */
export function initFilm() {
  const film = document.querySelector(".film");
  if (!film) return null;
  const track = film.querySelector(".film__track");
  const roomy = matchMedia("(min-width: 900px) and (min-height: 520px)");
  let travel = 0;

  const draw = () => {
    if (!travel) return;
    const progress = Math.min(Math.max(scrollY - film.offsetTop, 0), travel);
    track.style.translate = `${-progress}px 0`;
  };
  const measure = () => {
    film.classList.toggle("film--pinned", roomy.matches);
    const overflow = track.offsetWidth - document.documentElement.clientWidth;
    travel = roomy.matches ? Math.max(overflow, 0) : 0;
    film.style.height = travel ? `${travel + innerHeight}px` : "";
    if (!travel) track.style.translate = "";
    draw();
  };

  measure();
  addEventListener("resize", measure);
  addEventListener("load", measure);
  document.fonts.ready.then(measure);
  addEventListener("scroll", draw, { passive: true });

  return {
    /** Page scroll position that centres `el` in the strip, or null if it isn't in there. */
    offsetFor(el) {
      if (!travel || !track.contains(el)) return null;
      const x = el.offsetLeft - (innerWidth - el.offsetWidth) / 2;
      return film.offsetTop + Math.min(Math.max(x, 0), travel);
    },
  };
}
