(() => {
  const page = document.querySelector(".tc-page");
  const stage = document.querySelector(".tc-stage");
  const ring = document.querySelector(".tc-ring");
  const cards = [...document.querySelectorAll(".tc-card")];
  const currentEl = document.querySelector(".tc-current");
  const tagEl = document.querySelector(".tc-active-tag");
  const titleEl = document.querySelector(".tc-active-title");

  if (!page || !stage || !ring || !cards.length) return;

  let xPos = 0;
  let rotationY = 180;
  let targetRotationY = 180;
  let dragging = false;
  let autoSpin = true;
  let lastInteraction = Date.now();

  function setCardTransforms() {
    cards.forEach((card, i) => {
      card.style.transformOrigin = "50% 50% 540px";
      card.style.transform = `translate3d(0px, 0px, -540px) rotateY(${i * -36}deg)`;
      card.style.transitionDelay = `${i * 70}ms`;
    });

    requestAnimationFrame(() => {
      cards.forEach((card) => card.classList.add("is-in"));
      updateActiveCard();
    });
  }

  function wrapAngle(angle) {
    let a = angle % 360;
    if (a < 0) a += 360;
    return a;
  }

  function shortestDistance(angle) {
    const a = wrapAngle(angle);
    return a > 180 ? 360 - a : a;
  }

  function updateActiveCard() {
    let bestIndex = 0;
    let bestDistance = Infinity;

    cards.forEach((card, i) => {
      const worldAngle = rotationY - 180 - i * 36;
      const distance = shortestDistance(worldAngle);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = i;
      }

      const opacity = Math.max(0.4, 1 - distance / 220);
      const brightness = Math.max(0.62, 1 - distance / 320);
      const scale = 1 - Math.min(0.08, distance / 2400);

      card.style.opacity = opacity.toFixed(3);
      card.style.filter = `brightness(${brightness.toFixed(3)})`;
      card.style.setProperty("--card-scale", scale.toFixed(3));
      card.classList.toggle("is-active", i === bestIndex);
    });

    const active = cards[bestIndex];
    currentEl.textContent = active.dataset.index || String(bestIndex + 1).padStart(2, "0");
    tagEl.textContent = active.dataset.tag || "";
    titleEl.textContent = active.dataset.title || "";
  }

  function getClientX(event) {
    if (event.touches && event.touches.length) return event.touches[0].clientX;
    if (event.changedTouches && event.changedTouches.length) return event.changedTouches[0].clientX;
    return event.clientX;
  }

  function dragStart(event) {
    dragging = true;
    autoSpin = false;
    lastInteraction = Date.now();
    xPos = Math.round(getClientX(event));
    stage.classList.add("is-dragging");
  }

  function drag(event) {
    if (!dragging) return;

    const currentX = Math.round(getClientX(event));
    const delta = (currentX - xPos) % 360;
    targetRotationY -= delta;
    xPos = currentX;
    lastInteraction = Date.now();
  }

  function dragEnd() {
    dragging = false;
    stage.classList.remove("is-dragging");
    lastInteraction = Date.now();
  }

  stage.addEventListener("mousedown", dragStart);
  window.addEventListener("mousemove", drag);
  window.addEventListener("mouseup", dragEnd);

  stage.addEventListener("touchstart", dragStart, { passive: true });
  window.addEventListener("touchmove", drag, { passive: true });
  window.addEventListener("touchend", dragEnd, { passive: true });

  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    autoSpin = false;
    targetRotationY += event.deltaY * 0.08;
    lastInteraction = Date.now();
  }, { passive: false });

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      autoSpin = false;
      lastInteraction = Date.now();
      cards.forEach((other) => {
        other.style.opacity = other === card ? "1" : "0.5";
      });
    });

    card.addEventListener("mouseleave", () => {
      updateActiveCard();
      lastInteraction = Date.now();
    });
  });

  function animate() {
    if (!dragging && Date.now() - lastInteraction > 2400) {
      autoSpin = true;
    }

    if (autoSpin && !dragging) {
      targetRotationY -= 0.12;
    }

    rotationY += (targetRotationY - rotationY) * 0.12;
    ring.style.transform = `rotateY(${rotationY}deg)`;
    updateActiveCard();
    requestAnimationFrame(animate);
  }

  setCardTransforms();
  requestAnimationFrame(animate);
})();
