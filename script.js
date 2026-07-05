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
    { el: document.getElementById("heroMedia"),         speed: 0.35 },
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

  /* ============================================================
     6. CARRINHO
     - Estado: objeto { "X-Base": { price: 29.9, qty: 2 }, ... }
     - localStorage: o carrinho sobrevive se a pessoa recarregar
       ou fechar a página (comum no celular).
     - Envio: monta UMA mensagem com todos os itens + total e
       abre o WhatsApp.
     ============================================================ */
  const WHATSAPP = "5548999883740"; // 55 + DDD + número, só dígitos
  const STORAGE_KEY = "food-cart";

  const els = {
    fab: document.getElementById("cartFab"),
    badge: document.getElementById("cartBadge"),
    drawer: document.getElementById("cartDrawer"),
    overlay: document.getElementById("cartOverlay"),
    close: document.getElementById("cartClose"),
    items: document.getElementById("cartItems"),
    empty: document.getElementById("cartEmpty"),
    total: document.getElementById("cartTotal"),
    send: document.getElementById("cartSend"),
    clear: document.getElementById("cartClear"),
  };

  // Carrega carrinho salvo (se existir)
  let cart = {};
  try {
    cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch { cart = {}; }

  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));

  // "R$ 29,90" → 29.9
  const parsePrice = (txt) =>
    parseFloat(txt.replace("R$", "").trim().replace(",", "."));

  // 29.9 → "R$ 29,90"
  const formatPrice = (n) =>
    n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const cartCount = () =>
    Object.values(cart).reduce((sum, i) => sum + i.qty, 0);

  const cartTotal = () =>
    Object.values(cart).reduce((sum, i) => sum + i.price * i.qty, 0);

  /* ---- Renderização: redesenha o carrinho a partir do estado ---- */
  const render = () => {
    // Badge do botão flutuante
    const count = cartCount();
    els.badge.hidden = count === 0;
    els.badge.textContent = count;

    // Lista de itens
    els.items.querySelectorAll(".cart-item").forEach((el) => el.remove());
    els.empty.hidden = count > 0;

    Object.entries(cart).forEach(([name, item]) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item__info">
          <div class="cart-item__name">${name}</div>
          <div class="cart-item__price">${formatPrice(item.price)} un.</div>
        </div>
        <div class="cart-item__qty">
          <button type="button" data-action="dec" data-name="${name}" aria-label="Diminuir">−</button>
          <span>${item.qty}</span>
          <button type="button" data-action="inc" data-name="${name}" aria-label="Aumentar">+</button>
        </div>`;
      els.items.appendChild(row);
    });

    // Total e estado do botão de envio
    els.total.textContent = formatPrice(cartTotal());
    els.send.disabled = count === 0;
    save();
  };

  /* ---- Abrir / fechar drawer ---- */
  const openCart = () => {
    els.drawer.hidden = false;
    els.overlay.hidden = false;
    // requestAnimationFrame garante que o navegador aplique o estado
    // inicial antes da classe que dispara a transição
    requestAnimationFrame(() => {
      els.drawer.classList.add("is-open");
      els.overlay.classList.add("is-open");
    });
  };
  const closeCart = () => {
    els.drawer.classList.remove("is-open");
    els.overlay.classList.remove("is-open");
    setTimeout(() => {
      els.drawer.hidden = true;
      els.overlay.hidden = true;
    }, 450); // espera a transição CSS terminar
  };

  els.fab.addEventListener("click", openCart);
  els.close.addEventListener("click", closeCart);
  els.overlay.addEventListener("click", closeCart);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  /* ---- Adicionar item (botões do menu) ---- */
  document.querySelectorAll(".card .btn--tiny").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      const name = card.querySelector(".card__title").textContent.trim();
      const price = parsePrice(card.querySelector(".card__price").textContent);

      if (cart[name]) {
        cart[name].qty += 1;
      } else {
        cart[name] = { price, qty: 1 };
      }
      render();

      // Feedback: botão confirma + carrinho "pula"
      const original = btn.textContent;
      btn.textContent = "No carrinho ✓";
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1200);

      els.fab.classList.remove("is-bump");
      void els.fab.offsetWidth; // reinicia a animação
      els.fab.classList.add("is-bump");
    });
  });

  /* ---- +/− dentro do carrinho (event delegation:
          um listener na lista cuida de todos os botões) ---- */
  els.items.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, name } = btn.dataset;
    if (!cart[name]) return;

    if (action === "inc") cart[name].qty += 1;
    if (action === "dec") {
      cart[name].qty -= 1;
      if (cart[name].qty <= 0) delete cart[name]; // zerou → remove
    }
    render();
  });

  /* ---- Limpar tudo ---- */
  els.clear.addEventListener("click", () => {
    cart = {};
    render();
  });

  /* ---- Enviar pedido completo pro WhatsApp ---- */
  els.send.addEventListener("click", () => {
    if (cartCount() === 0) return;

    const lines = Object.entries(cart).map(
      ([name, item]) =>
        `• ${item.qty}x ${name} — ${formatPrice(item.price * item.qty)}`
    );

    const msg =
      `Olá! Quero fazer um pedido na FOOD 🍔\n\n` +
      lines.join("\n") +
      `\n\n*Total: ${formatPrice(cartTotal())}*\n\n` +
      `Pode confirmar?`;

    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener"
    );
  });

  render(); // desenha o estado salvo ao carregar a página
})();
