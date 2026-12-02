(() => {
  const root = document.querySelector(".exact-carousel");
  const stage = root?.querySelector(".stage");
  const ring = root?.querySelector(".ring");
  const cards = [...(root?.querySelectorAll(".img") || [])];

  const viewer = document.querySelector(".portfolio-viewer");
  const viewerImage = viewer?.querySelector(".portfolio-viewer__image");
  const viewerTag = viewer?.querySelector(".portfolio-viewer__tag");
  const viewerClose = viewer?.querySelector(".portfolio-viewer__close");

  if (!stage || !ring || cards.length !== 10) return;

  const CARD_STEP = 36;
  const RADIUS = 500;
  const PARALLAX_TRAVEL = 500;

  let xPos = 0;
  let rotationY = 180;
  let targetRotationY = 180;
  let dragging = false;
  let dragStartX = 0;
  let dragDistance = 0;
  let suppressClickUntil = 0;
  let rafId = 0;

  const wrap = (min, max, value) => {
    const range = max - min;
    return ((((value - min) % range) + range) % range) + min;
  };

  const shortestAngle = (angle) =>
    ((angle + 180) % 360 + 360) % 360 - 180;

  function getBgPos(index, rotation = rotationY) {
    return 100 -
      wrap(0, 360, rotation - 180 - index * CARD_STEP) /
      360 * PARALLAX_TRAVEL;
  }

  function applyParallax() {
    cards.forEach((card, index) => {
      card.style.backgroundPosition = `${getBgPos(index)}px 0px`;
    });
  }

  cards.forEach((card, index) => {
    card.style.transformOrigin = `50% 50% ${RADIUS}px`;
    card.style.transform =
      `translate3d(0px, 0px, -${RADIUS}px) rotateY(${index * -CARD_STEP}deg)`;
    card.style.backgroundImage = `url("${card.dataset.src}")`;
    card.style.backgroundPosition = `${getBgPos(index, 180)}px 0px`;
    card.style.backfaceVisibility = "hidden";
    card.style.webkitBackfaceVisibility = "hidden";
    card.style.setProperty("--delay", `${index * 0.1}s`);
  });

  ring.style.transform = "rotateY(180deg)";
  ring.style.cursor = "grab";

  requestAnimationFrame(() => {
    cards.forEach((card) => card.classList.add("is-revealed"));
  });

  function getClientX(event) {
    if (event.touches?.length) return event.touches[0].clientX;
    if (event.changedTouches?.length) return event.changedTouches[0].clientX;
    return event.clientX;
  }

  function dragStart(event) {
    if (viewer && !viewer.hidden) return;

    dragging = true;
    xPos = Math.round(getClientX(event));
    dragStartX = xPos;
    dragDistance = 0;

    ring.style.cursor = "grabbing";
    stage.classList.add("is-dragging");
  }

  function drag(event) {
    if (!dragging) return;

    const currentX = Math.round(getClientX(event));
    const delta = (currentX - xPos) % 360;

    dragDistance = Math.max(dragDistance, Math.abs(currentX - dragStartX));
    targetRotationY -= delta;
    xPos = currentX;
  }

  function dragEnd() {
    const wasDrag = dragDistance > 6;

    dragging = false;
    ring.style.cursor = "grab";
    stage.classList.remove("is-dragging");

    if (wasDrag) suppressClickUntil = Date.now() + 260;
    dragDistance = 0;
  }

  stage.addEventListener("mousedown", dragStart);
  window.addEventListener("mousemove", drag);
  window.addEventListener("mouseup", dragEnd);

  stage.addEventListener("touchstart", dragStart, { passive: true });
  window.addEventListener("touchmove", drag, { passive: true });
  window.addEventListener("touchend", dragEnd, { passive: true });

  stage.addEventListener("wheel", (event) => {
    if (viewer && !viewer.hidden) return;

    event.preventDefault();

    const delta =
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ? event.deltaX
        : event.deltaY;

    targetRotationY -= delta * 0.42;
  }, { passive: false });

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (viewer && !viewer.hidden) return;

      cards.forEach((other) => {
        other.style.opacity = other === card ? "1" : "0.5";
      });
    });

    card.addEventListener("mouseleave", () => {
      cards.forEach((other) => {
        other.style.opacity = "1";
      });
    });
  });

  function cardFacingAngle(index) {
    return shortestAngle(rotationY - index * CARD_STEP);
  }

  function getVisuallyClickedCard(clientX, clientY) {
    const visible = [];

    cards.forEach((card, index) => {
      const facing = cardFacingAngle(index);

      if (Math.abs(facing) >= 90) return;

      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const nx = Math.abs(clientX - cx) / Math.max(rect.width / 2, 1);
      const ny = Math.abs(clientY - cy) / Math.max(rect.height / 2, 1);

      visible.push({
        card,
        inside,
        facing,
        score:
          nx +
          ny * 0.35 +
          Math.abs(facing) / 1200 +
          (inside ? 0 : 20)
      });
    });

    const inside = visible
      .filter((item) => item.inside)
      .sort((a, b) => a.score - b.score);

    if (inside.length) return inside[0].card;

    const nearest = visible.sort((a, b) => a.score - b.score)[0];
    return nearest && nearest.score < 21.25 ? nearest.card : null;
  }

  stage.addEventListener("click", (event) => {
    if (viewer && !viewer.hidden) return;
    if (Date.now() < suppressClickUntil) return;

    const card = getVisuallyClickedCard(event.clientX, event.clientY);
    if (card) openViewer(card);
  });

  function openViewer(card) {
    if (!viewer || !viewerImage) return;

    const fullSrc = card.dataset.full || card.dataset.src;
    const tag = card.dataset.tag || "PORTFOLIO";

    viewerImage.src = fullSrc;
    viewerImage.alt = `${tag} — Xander Heredia`;
    if (viewerTag) viewerTag.textContent = tag;

    viewer.hidden = false;
    viewer.setAttribute("aria-hidden", "false");
    document.body.classList.add("portfolio-viewer-open");

    requestAnimationFrame(() => {
      viewer.classList.add("is-open");
    });

    viewerClose?.focus();
  }

  function closeViewer() {
    if (!viewer) return;

    viewer.classList.remove("is-open");
    viewer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("portfolio-viewer-open");

    window.setTimeout(() => {
      viewer.hidden = true;
      if (viewerImage) {
        viewerImage.src = "";
        viewerImage.alt = "";
      }
    }, 260);
  }

  viewerClose?.addEventListener("click", closeViewer);

  viewer?.addEventListener("click", (event) => {
    if (event.target === viewer) closeViewer();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && viewer && !viewer.hidden) {
      closeViewer();
    }
  });

  function tick() {
    rotationY += (targetRotationY - rotationY) * 0.16;

    ring.style.transform = `rotateY(${rotationY}deg)`;
    applyParallax();

    rafId = requestAnimationFrame(tick);
  }

  applyParallax();
  rafId = requestAnimationFrame(tick);

  window.addEventListener("pagehide", () => cancelAnimationFrame(rafId), { once: true });
})();
