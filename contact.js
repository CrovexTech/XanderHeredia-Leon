(() => {
  const card = document.querySelector("#contact3dCard");
  const stage = document.querySelector(".contact3d-stage");
  const form = document.querySelector("#contactForm");
  const submit = document.querySelector("#contactSubmit");
  const status = document.querySelector("#contactFormStatus");

  const envelope = document.querySelector("#contactEnvelope");
  const mailScene = document.querySelector("#contactMailScene");
  const truck = document.querySelector("#contactTruck");
  const truckSlot = document.querySelector("#contactTruckSlot");

  let busy = false;

  const previewDelivery =
    ["localhost", "127.0.0.1"].includes(window.location.hostname) &&
    new URLSearchParams(window.location.search).get("preview") === "delivery";

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const setStatus = (message, tone = "") => {
    if (!status) return;
    status.textContent = message;
    status.className = `contact3d-form__status${tone ? ` ${tone}` : ""}`;
  };

  const resetVisuals = () => {
    busy = false;

    if (stage) {
      stage.classList.remove(
        "is-mailing",
        "is-truck-visible",
        "is-driving",
        "is-complete"
      );
    }

    [card, envelope, truck, mailScene].forEach((el) => {
      if (!el) return;
      el.getAnimations().forEach((animation) => animation.cancel());
      el.removeAttribute("style");
    });

    if (card) {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--shine-x", "50%");
      card.style.setProperty("--shine-y", "35%");
    }
  };

  const animateSuccess = async () => {
    if (!stage || !card || !envelope || !mailScene || !truck || !truckSlot) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      form.reset();
      setStatus("INQUIRY SENT TO CONTACT@XANDERHEREDIA.COM", "is-success");
      return;
    }

    busy = true;
    stage.classList.add("is-mailing");

    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");

    const stageRect = stage.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    stage.classList.add("is-truck-visible");
    const slotRect = truckSlot.getBoundingClientRect();

    const envWidth = envelope.offsetWidth;
    const envHeight = envelope.offsetHeight;

    const startX =
      cardRect.left - stageRect.left + (cardRect.width - envWidth) / 2;
    const startY =
      cardRect.top - stageRect.top + (cardRect.height - envHeight) / 2;

    const endX =
      slotRect.left - stageRect.left + slotRect.width / 2 - envWidth / 2;
    const endY =
      slotRect.top - stageRect.top + slotRect.height / 2 - envHeight / 2;

    envelope.style.left = "0px";
    envelope.style.top = "0px";
    envelope.style.opacity = "0";
    envelope.style.transform =
      `translate3d(${startX}px, ${startY}px, 90px) scale(.88)`;

    setStatus("FOLDING INTO ENVELOPE…");

    const content = card.querySelector(".contact3d-card__surface");

    const cardFold = card.animate(
      [
        {
          transform:
            "rotateX(0deg) rotateY(0deg) translateZ(32px) scale(1,1)",
          opacity: 1,
          filter: "brightness(1)"
        },
        {
          offset: 0.35,
          transform:
            "rotateX(8deg) rotateY(-3deg) translate3d(0,-10px,46px) scale(.94,.78)",
          opacity: 1,
          filter: "brightness(.95)"
        },
        {
          offset: 0.72,
          transform:
            "rotateX(18deg) rotateY(-5deg) translate3d(0,-22px,58px) scale(.62,.32)",
          opacity: .95,
          filter: "brightness(.82)"
        },
        {
          transform:
            "rotateX(28deg) rotateY(-6deg) translate3d(0,-32px,64px) scale(.36,.12)",
          opacity: 0,
          filter: "brightness(.65)"
        }
      ],
      {
        duration: 820,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "forwards"
      }
    );

    if (content) {
      content.animate(
        [
          { opacity: 1, transform: "scale(1)" },
          { opacity: .35, transform: "scale(.985)", offset: .48 },
          { opacity: 0, transform: "scale(.96)" }
        ],
        {
          duration: 520,
          easing: "ease",
          fill: "forwards"
        }
      );
    }
    await sleep(330);

    envelope.style.opacity = "1";
    envelope.style.visibility = "visible";
    envelope.animate(
      [
        {
          opacity: 0,
          transform:
            `translate3d(${startX}px, ${startY + 10}px, 90px) scale(.62) rotateX(10deg) rotateZ(-2deg)`
        },
        {
          opacity: 1,
          transform:
            `translate3d(${startX}px, ${startY}px, 110px) scale(.88) rotateX(0deg) rotateZ(0deg)`
        }
      ],
      {
        duration: 330,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "forwards"
      }
    );

    const flap = envelope.querySelector(".contact3d-envelope__flap");
    if (flap) {
      flap.animate(
        [
          { transform: "translateY(-2px) rotateX(-22deg)" },
          { transform: "translateY(0) rotateX(0deg)" }
        ],
        {
          duration: 280,
          delay: 120,
          easing: "cubic-bezier(.22,.61,.36,1)",
          fill: "forwards"
        }
      );
    }

    await cardFold.finished.catch(() => {});

    form.reset();

    const sceneFade = mailScene.animate(
      [
        { opacity: 0, transform: "translateY(14px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      {
        duration: 350,
        easing: "ease-out",
        fill: "forwards"
      }
    );

    const truckEntrance = truck.animate(
      [
        { transform: "translate3d(32px,0,0)", opacity: 0 },
        { transform: "translate3d(0,0,0)", opacity: 1 }
      ],
      {
        duration: 420,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "forwards"
      }
    );

    await Promise.all([
      sceneFade.finished.catch(() => {}),
      truckEntrance.finished.catch(() => {})
    ]);

    setStatus("DELIVERING TO CONTACT@XANDERHEREDIA.COM", "is-success");

    const liveSlotRect = truckSlot.getBoundingClientRect();
    const liveEndX =
      liveSlotRect.left - stageRect.left +
      liveSlotRect.width / 2 - envWidth / 2;
    const slotVisualNudgeY = window.innerWidth <= 700 ? -7 : -10;
    const liveEndY =
      liveSlotRect.top - stageRect.top +
      liveSlotRect.height / 2 - envHeight / 2 + slotVisualNudgeY;
    const envelopeFlight = envelope.animate(
      [
        {
          transform:
            `translate3d(${startX}px, ${startY}px, 110px) scale(.88) rotateZ(0deg)`,
          opacity: 1
        },
        {
          offset: .34,
          transform:
            `translate3d(${startX + (liveEndX - startX) * .34}px, ${startY - 76}px, 155px) scale(.68) rotateZ(-7deg)`,
          opacity: 1
        },
        {
          offset: .72,
          transform:
            `translate3d(${startX + (liveEndX - startX) * .78}px, ${liveEndY - 24}px, 125px) scale(.32) rotateZ(-3deg)`,
          opacity: 1
        },
        {
          offset: .9,
          transform:
            `translate3d(${liveEndX - 4}px, ${liveEndY - 2}px, 95px) scale(.10) rotateZ(0deg)`,
          opacity: .18
        },
        {
          transform:
            `translate3d(${liveEndX}px, ${liveEndY}px, 85px) scale(.01) rotateZ(0deg)`,
          opacity: 0
        }
      ],
      {
        duration: 980,
        easing: "cubic-bezier(.36,.03,.18,1)",
        fill: "forwards"
      }
    );

    await envelopeFlight.finished.catch(() => {});
    envelope.style.opacity = "0";
    envelope.style.visibility = "hidden";

    const rearDoor = truck.querySelector(".contact3d-truck__rear-door");
    if (rearDoor) {
      rearDoor.animate(
        [
          { filter: "brightness(1)" },
          { filter: "brightness(1.9)" },
          { filter: "brightness(1)" }
        ],
        { duration: 260, easing: "ease-out" }
      );
    }

    await sleep(180);

    stage.classList.add("is-driving");

    const truckDrive = truck.animate(
      [
        { transform: "translate3d(0,0,0)", opacity: 1 },
        {
          transform: `translate3d(${Math.max(460, stageRect.width * .78)}px,-3px,0)`,
          opacity: 1,
          offset: .85
        },
        {
          transform: `translate3d(${Math.max(580, stageRect.width * .98)}px,-3px,0)`,
          opacity: 0
        }
      ],
      {
        duration: 1250,
        easing: "cubic-bezier(.4,.02,.18,.99)",
        fill: "forwards"
      }
    );

    await truckDrive.finished.catch(() => {});
    stage.classList.add("is-complete");

    setStatus("INQUIRY SENT TO CONTACT@XANDERHEREDIA.COM", "is-success");

    await sleep(350);

    mailScene.animate(
      [
        { opacity: 1 },
        { opacity: 0 }
      ],
      {
        duration: 250,
        easing: "ease",
        fill: "forwards"
      }
    );

    card.getAnimations().forEach((animation) => animation.cancel());
    if (content) {
      content.getAnimations().forEach((animation) => animation.cancel());
      content.style.opacity = "";
      content.style.transform = "";
    }

    card.style.opacity = "0";
    card.style.transform =
      "rotateX(0deg) rotateY(0deg) translate3d(0,24px,32px) scale(.97)";

    await sleep(200);

    stage.classList.remove(
      "is-mailing",
      "is-truck-visible",
      "is-driving",
      "is-complete"
    );

    envelope.getAnimations().forEach((animation) => animation.cancel());
    envelope.querySelectorAll("*").forEach((el) => {
      el.getAnimations().forEach((animation) => animation.cancel());
    });
    envelope.removeAttribute("style");
    envelope.style.visibility = "hidden";
    truck.getAnimations().forEach((animation) => animation.cancel());
    truck.removeAttribute("style");
    mailScene.getAnimations().forEach((animation) => animation.cancel());
    mailScene.removeAttribute("style");

    card.animate(
      [
        {
          opacity: 0,
          transform:
            "rotateX(0deg) rotateY(0deg) translate3d(0,24px,32px) scale(.97)"
        },
        {
          opacity: 1,
          transform:
            "rotateX(0deg) rotateY(0deg) translate3d(0,0,32px) scale(1)"
        }
      ],
      {
        duration: 520,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "forwards"
      }
    );

    await sleep(540);
    card.removeAttribute("style");
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--shine-x", "50%");
    card.style.setProperty("--shine-y", "35%");

    busy = false;
  };

  if (card && stage && window.matchMedia("(pointer: fine)").matches) {
    stage.addEventListener("pointermove", (event) => {
      if (busy) return;

      const rect = stage.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      const ry = (px - 0.5) * 5.5;
      const rx = (0.5 - py) * 4.2;

      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      card.style.setProperty("--shine-x", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--shine-y", `${(py * 100).toFixed(1)}%`);
    });

    stage.addEventListener("pointerleave", () => {
      if (busy) return;
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--shine-x", "50%");
      card.style.setProperty("--shine-y", "35%");
    });
  }

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;

    const data = Object.fromEntries(new FormData(form).entries());

    if (submit) {
      submit.disabled = true;
      submit.classList.add("is-sending");
    }

    setStatus("SENDING…");

    try {
      if (previewDelivery) {
        await animateSuccess();
        return;
      }

      const payload = {
        name: String(data.name || "").trim(),
        email: String(data.email || "").trim(),
        company: String(data.company || "").trim(),
        type: String(data.type || "").trim(),
        message: String(data.message || "").trim(),
        _subject: `Xander Heredia Website Inquiry — ${String(data.type || "Professional Inquiry").trim()}`,
        _template: "table",
        _replyto: String(data.email || "").trim()
      };

      const response = await fetch(
        "https://formsubmit.co/ajax/contact@xanderheredia.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success === "false" || result.success === false) {
        throw new Error(
          result.message ||
          "Unable to send inquiry. Please try again."
        );
      }

      await animateSuccess();

    } catch (error) {
      resetVisuals();
      setStatus(
        error.message || "MESSAGE COULD NOT BE SENT. PLEASE TRY AGAIN.",
        "is-error"
      );
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.classList.remove("is-sending");
      }
    }
  });
})();
