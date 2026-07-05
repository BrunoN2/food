/* ============================================================
   FOOD — Landing Page · Vanilla JS
   1. Navbar com vidro ao rolar
   2. Reveal on scroll (IntersectionObserver)
   3. Parallax do cenário de fundo
   4. Tilt 3D do hambúrguer (mouse no desktop, giroscópio no mobile)
   5. Contadores animados das estatísticas
   ============================================================ */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Navbar: ganha fundo de vidro após 40px ---------- */
  const nav = document.getElementById("nav");
  const onScrollNav = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- 2. Reveal on scroll ----------
     IntersectionObserver é mais performático que escutar "scroll":
     o navegador avisa quando o elemento entra na tela. */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target); // anima só uma vez
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- 3. Parallax do fundo ----------
     Camadas se movem em velocidades diferentes → profundidade.
     requestAnimationFrame evita "jank" (travadas). */
  const layers = [
    { el: document.querySelector(".scene__sun"),        speed: 0.30 },
    { el: document.querySelector(".scene__city--far"),  speed: 0.18 },
    { el: document.querySelector(".scene__city--near"), speed: 0.10 },
    { el: document.querySelector(".scene__stars"),      speed: 0.45 },
  ].filter((l) => l.el);

  let ticking = false;
  const onParallax = () => {
    if (ticking || reduceMotion) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      layers.forEach(({ el, speed }) => {
        el.style.transform = `translateY(${y * speed}px)${
          el.classList.contains("scene__sun") ? " translateX(-50%)" : ""
        }`;
      });
      ticking = false;
    });
  };
  window.addEventListener("scroll", onParallax, { passive: true });

  /* ---------- 4. Tilt 3D do hambúrguer ---------- */
  const stage = document.getElementById("stage");
  const burger = document.getElementById("burger");

  if (stage && burger && !reduceMotion) {
    const MAX_TILT = 16; // graus

    const applyTilt = (rx, ry) => {
      burger.style.transform =
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };

    // Desktop: segue o mouse na hero inteira (mais fluido que só no stage)
    const hero = document.querySelector(".hero");
    hero.addEventListener("mousemove", (e) => {
      const r = stage.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) / (window.innerWidth / 2);  // -1 a 1
      const dy = (e.clientY - cy) / (window.innerHeight / 2);
      applyTilt(-dy * MAX_TILT, dx * MAX_TILT);
    });
    hero.addEventListener("mouseleave", () => {
      burger.style.transform = "rotateX(0deg) rotateY(0deg)";
    });

    // Mobile: giroscópio (quando o dispositivo permitir sem prompt)
    if ("DeviceOrientationEvent" in window &&
        typeof DeviceOrientationEvent.requestPermission !== "function") {
      window.addEventListener("deviceorientation", (e) => {
        if (e.beta === null || e.gamma === null) return;
        const rx = Math.max(-MAX_TILT, Math.min(MAX_TILT, (e.beta - 45) * 0.5));
        const ry = Math.max(-MAX_TILT, Math.min(MAX_TILT, e.gamma * 0.5));
        applyTilt(rx, ry);
      }, { passive: true });
    }
  }

  /* ---------- 5. Contadores animados (seção Sobre) ---------- */
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const isDecimal = String(el.dataset.count).includes(".");
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cúbico
      const value = target * eased;
      el.textContent = isDecimal ? value.toFixed(1) : Math.round(value);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => {
    if (reduceMotion) {
      el.textContent = el.dataset.count;
    } else {
      statObserver.observe(el);
    }
  });

  /* ---------- 6. Botões "Adicionar" → pedido direto no WhatsApp ----------
     Cada clique monta a mensagem com nome e preço do item e abre
     o wa.me com o texto já preenchido (encodeURIComponent cuida
     de acentos, espaços e emojis na URL). */
  const WHATSAPP = "5548999883740"; // 55 + DDD + número, só dígitos

  document.querySelectorAll(".card .btn--tiny").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      const item = card.querySelector(".card__title").textContent.trim();
      const price = card.querySelector(".card__price").textContent.trim();

      const msg =
        `Olá! Quero pedir na FOOD 🍔\n\n` +
        `• ${item} — ${price}\n\n` +
        `Pode confirmar meu pedido?`;

      window.open(
        `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`,
        "_blank",
        "noopener"
      );

      // Feedback visual rápido no botão
      const original = btn.textContent;
      btn.textContent = "Enviado ✓";
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1400);
    });
  });
})();
