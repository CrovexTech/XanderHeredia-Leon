(() => {
  const cards = Array.from(document.querySelectorAll(".folio-card"));
  const lightbox = document.querySelector(".folio-lightbox");

  if (!cards.length || !lightbox) return;

  const lightboxImage = lightbox.querySelector(".folio-lightbox__image");
  const lightboxLabel = lightbox.querySelector(".folio-lightbox__label");
  const lightboxTitle = lightbox.querySelector(".folio-lightbox__title");
  const closeButton = lightbox.querySelector(".folio-lightbox__close");

  lightbox.hidden = true;
  document.body.classList.remove("lightbox-open");

  let lastFocusedCard = null;

  function openLightbox(card) {
    const image = card.querySelector("img");
    if (!image) return;

    lastFocusedCard = card;
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "";
    lightboxLabel.textContent = card.dataset.label || "";
    lightboxTitle.textContent = card.dataset.title || image.alt || "";

    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    lightboxImage.src = "";
    lightboxImage.alt = "";
    if (lastFocusedCard) lastFocusedCard.focus();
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

  closeButton.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });
})();
