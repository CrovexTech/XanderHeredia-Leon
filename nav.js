(() => {
  const BUTTON = document.querySelector(".menu-toggle");
  const NAV = document.querySelector(".site-nav");

  if (!BUTTON || !NAV) return;

  function SET_MENU(open) {
    document.body.classList.toggle("menu-open", open);

    BUTTON.setAttribute("aria-pressed", String(open));
    BUTTON.setAttribute("aria-expanded", String(open));
    BUTTON.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function TOGGLE() {
    const next =
      BUTTON.matches('[aria-pressed="false"]');

    SET_MENU(next);
  }

  BUTTON.addEventListener("click", TOGGLE);

  NAV.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => SET_MENU(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") SET_MENU(false);
  });

  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("menu-open")) return;
    if (NAV.contains(event.target) || BUTTON.contains(event.target)) return;

    SET_MENU(false);
  });
})();
