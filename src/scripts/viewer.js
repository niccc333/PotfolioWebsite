const large = (src) => src.replace("/web/", "/web/large/");

/** Click any photo to see it full screen, in the high-quality copy from Assets/web/large. */
export function initViewer({ reducedMotion }) {
  const photos = [...document.querySelectorAll(".photo img, .triptych__panel img")];
  if (!photos.length) return;

  const viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", "Photo viewer");
  viewer.innerHTML = `
    <img class="viewer__photo" alt="" />
    <button class="viewer__close" type="button">close</button>
    <button class="viewer__previous" type="button">previous</button>
    <button class="viewer__next" type="button">next</button>`;
  document.body.append(viewer);
  const picture = viewer.querySelector(".viewer__photo");
  let current = 0;

  const show = (index) => {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    const use = (img) => {
      picture.src = img.src;
      picture.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
    };
    picture.alt = photo.alt;
    picture.style.filter = getComputedStyle(photo).filter;
    // The page's copy is already loaded, so it stands in until the large one is ready.
    use(photo);
    const best = new Image();
    best.src = large(photo.src);
    best.decode().then(() => photos[current] === photo && use(best), () => {});
    // Have the neighbours ready too.
    for (const step of [1, -1]) {
      new Image().src = large(photos[(current + step + photos.length) % photos.length].src);
    }
  };

  /** Runs `change` while the picture travels from `from` to `to`. */
  const travel = (from, to, change) => {
    if (reducedMotion || !document.startViewTransition) return change();
    from.style.viewTransitionName = "viewed";
    document.documentElement.classList.add("is-viewing");
    const transition = document.startViewTransition(() => {
      from.style.viewTransitionName = "";
      change();
      to.style.viewTransitionName = "viewed";
    });
    transition.finished.finally(() => {
      to.style.viewTransitionName = "";
      document.documentElement.classList.remove("is-viewing");
    });
  };

  const open = (index) => {
    if (viewer.open || !photos[index].naturalWidth) return;
    travel(photos[index], picture, () => {
      show(index);
      viewer.showModal();
    });
  };
  const close = () => {
    if (!viewer.open) return;
    const photo = photos[current];
    const box = photo.getBoundingClientRect();
    const visible = box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
    if (visible) travel(picture, photo, () => viewer.close());
    else viewer.close();
  };

  photos.forEach((photo, index) => {
    const frame = photo.parentElement;
    frame.dataset.view = "";
    frame.addEventListener("click", () => open(index));
    // Reachable without a mouse as well.
    photo.tabIndex = 0;
    photo.setAttribute("role", "button");
    photo.setAttribute("aria-label", `View larger: ${photo.alt}`);
    photo.dataset.view = "";
    photo.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open(index);
    });
  });

  viewer.addEventListener("click", (event) => {
    if (event.target.matches(".viewer__previous")) show(current - 1);
    else if (event.target.matches(".viewer__next")) show(current + 1);
    else if (!zoomed()) close();
  });
  viewer.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(current - 1);
    else if (event.key === "ArrowRight") show(current + 1);
    else if (!/^(Arrow|Page|Home|End)/.test(event.key)) return;
    event.preventDefault();
  });

  // The page behind stays put. Pinching in, and moving around once zoomed, still work.
  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;
  const hold = (event) => {
    event.stopPropagation();
    if (!event.ctrlKey && !zoomed() && !(event.touches?.length > 1)) event.preventDefault();
  };
  viewer.addEventListener("wheel", hold, { passive: false });
  viewer.addEventListener("touchmove", hold, { passive: false });

  // Swipe sideways to browse.
  let startX = null;
  viewer.addEventListener(
    "touchstart",
    (event) => {
      startX = event.touches.length === 1 && !zoomed() ? event.touches[0].clientX : null;
    },
    { passive: true },
  );
  viewer.addEventListener("touchend", (event) => {
    if (startX === null || event.touches.length) return;
    const moved = event.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(moved) < 45) return;
    event.preventDefault();
    show(current + (moved < 0 ? 1 : -1));
  });
}
