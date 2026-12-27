import { initLenis } from "./scripts/lenis-setup.js";
import { initReveals, initParallax } from "./scripts/motion.js";
import { initFilm } from "./scripts/film.js";
import { initTransition } from "./scripts/transition.js";
import { initScrapTrail } from "./scripts/scrap-trail.js";
import { initViewer } from "./scripts/viewer.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

initReveals();
initViewer({ reducedMotion });

if (!reducedMotion) {
  const film = initFilm();
  initLenis(film);
  initParallax();
  initTransition();
  initScrapTrail();
}
