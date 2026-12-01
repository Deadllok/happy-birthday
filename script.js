/* ============================================================
   Поздравление — лёгкие интерактивные эффекты
   ============================================================ */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Год в подвале */
  const yearEl = document.querySelector(".site-footer__year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Шапка: фон при прокрутке */
  const header = document.getElementById("header");
  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Появление блоков при скролле */
  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = Array.from(entry.target.parentElement.children).filter(
            (el) => el.classList.contains("reveal")
          );
          const index = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = Math.max(0, index) * 90 + "ms";
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  /* Параллакс hero по движению мыши */
  const frame = document.getElementById("hero-frame");
  const art = document.getElementById("hero-art");
  if (frame && art && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    frame.addEventListener("pointermove", (event) => {
      const rect = frame.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      art.style.transform = `translate3d(${x * 22}px, ${y * 18}px, 0)`;
    });
    frame.addEventListener("pointerleave", () => {
      art.style.transform = "";
    });
  }

  /* Просмотр фото: открываем по клику по центру экрана */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  let lastFocused = null;

  const openLightbox = (img) => {
    if (!lightbox || !lightboxImg) return;
    lastFocused = document.activeElement;
    lightboxImg.src = img.getAttribute("src");
    lightboxImg.alt = img.alt;
    if (lightboxCaption) lightboxCaption.textContent = img.alt;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    if (lightboxClose) {
      window.setTimeout(() => lightboxClose.focus(), 120);
    }
  };

  const closeLightbox = () => {
    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  };

  document.querySelectorAll(".photo-slot__img, .moment__img").forEach((img) => {
    img.classList.add("js-photo");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Открыть фото: " + img.alt);
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(img);
      }
    });
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxImg) lightboxImg.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeLightbox();
    });
  }

  /* Сюрприз: раскрываем сообщение и сыплем сердечки */
  const surpriseBtn = document.getElementById("surprise-btn");
  const surpriseCard = document.getElementById("surprise-card");
  const secret = document.getElementById("secret-message");
  const heartsLayer = document.getElementById("hearts");

  if (surpriseBtn && surpriseCard && secret) {
    surpriseBtn.addEventListener("click", () => {
      const open = surpriseCard.classList.toggle("is-open");
      surpriseBtn.setAttribute("aria-expanded", String(open));
      secret.setAttribute("aria-hidden", String(!open));

      if (open && heartsLayer) {
        const count = reduceMotion ? 0 : 18;
        for (let i = 0; i < count; i++) {
          const heart = document.createElement("span");
          heart.className = "heart";
          heart.textContent = i % 3 === 0 ? "♥" : "✦";
          heart.style.left = 6 + Math.random() * 88 + "%";
          heart.style.animationDelay = Math.random() * 0.8 + "s";
          heart.style.animationDuration = 2 + Math.random() * 1.4 + "s";
          heart.style.fontSize = 0.9 + Math.random() * 1.2 + "rem";
          heartsLayer.appendChild(heart);
          heart.addEventListener("animationend", () => heart.remove());
        }
      }

      if (open) {
        surpriseBtn.innerHTML = 'Спасибо <span aria-hidden="true">♥</span>';
      } else {
        surpriseBtn.innerHTML = 'Нажми сюда <span aria-hidden="true">✦</span>';
      }
    });
  }

  /* Плавная прокрутка для якорей (на случай старых браузеров) */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });
})();
