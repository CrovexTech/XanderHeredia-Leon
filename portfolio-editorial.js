(() => {
  const cards = [...document.querySelectorAll(".ep-photo")];
  const reveals = [...document.querySelectorAll(".ep-reveal")];
  const lightbox = document.querySelector(".ep-lightbox");

  if (lightbox) {
    lightbox.hidden = true;
  }

  const lightboxImage = lightbox?.querySelector(".ep-lightbox__image");
  const lightboxLabel = lightbox?.querySelector(".ep-lightbox__label");
  const lightboxTitle = lightbox?.querySelector(".ep-lightbox__title");
  const closeButton = lightbox?.querySelector(".ep-lightbox__close");

  function openLightbox(card) {
    if (!lightbox || !lightboxImage) return;
    const img = card.querySelector("img");
    if (!img) return;

    lightboxImage.src = img.currentSrc || img.src;
    lightboxImage.alt = img.alt || "";
    lightboxLabel.textContent = card.dataset.label || "";
    lightboxTitle.textContent = card.dataset.title || "";
    lightbox.hidden = false;
    document.body.classList.add("ep-lightbox-open");
    closeButton?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("ep-lightbox-open");
    if (lightboxImage) lightboxImage.src = "";
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(card);
      }
    });
  });

  closeButton?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    reveals.forEach((item) => observer.observe(item));
  } else {
    reveals.forEach((item) => item.classList.add("is-visible"));
  }
})();
