const CONFIG = {
  META_PIXEL_ID: "000000000000000",
  PLANOS: {
    basico:   { NOME: "Plano Básico",   PRECO: 9.90,  CHECKOUT_URL: "https://herogateway.com/c/MB3637AD/BQ5D5RJM" },
    completo: { NOME: "Plano Completo", PRECO: 19.90, CHECKOUT_URL: "https://herogateway.com/c/59KNJWH4/7KVPY3G2" }
  },
  PRECO: 9.90,                       // preço exibido no resto da página (= plano básico)
  ANCORA: {
    MODO: "somados",                 // "somados" | "de-por" | "nenhum"
    VALOR: 97.00,
    PRECO_ANTERIOR_FOI_COBRADO: false
  },
  SELO_TOPO: "Pack digital · acesso imediato · pagamento único", // trocar por "Preço de lançamento" só se o preço for subir de verdade
  AUTORA: { NOME: "", FOTO: "assets/autora.webp", TEXTO: "" },
  DEPOIMENTOS: [],                   // { nome, cidade, texto, foto? } — só reais e autorizados
  GALERIA: [],                       // { src, legenda } — fotos reais dos brinquedos montados
  EMAIL_SUPORTE: "contato@papelaogigante.com.br",
  RAZAO_SOCIAL: "",
  CNPJ: ""
};

(function initPapelaoGigante() {
  const brl = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  const formattedPrice = brl.format(CONFIG.PRECO);

  function populateTextsAndPrices() {
    document.querySelectorAll('[data-config="selo-topo"]').forEach((el) => {
      el.textContent = CONFIG.SELO_TOPO;
    });

    document.querySelectorAll('[data-config="email-link"]').forEach((el) => {
      el.textContent = CONFIG.EMAIL_SUPORTE;
      el.setAttribute("href", `mailto:${CONFIG.EMAIL_SUPORTE}`);
    });

    const companyParts = [];
    if (CONFIG.RAZAO_SOCIAL && CONFIG.RAZAO_SOCIAL.trim()) {
      companyParts.push(CONFIG.RAZAO_SOCIAL.trim());
    }
    if (CONFIG.CNPJ && CONFIG.CNPJ.trim()) {
      companyParts.push(`CNPJ: ${CONFIG.CNPJ.trim()}`);
    }
    const companyText = companyParts.join(" · ");
    ["footer-company", "legal-company"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && companyText) {
        el.textContent = companyText;
        el.hidden = false;
      }
    });

    document.querySelectorAll('[data-price="full"]').forEach((el) => {
      el.textContent = formattedPrice;
    });

    document.querySelectorAll("[data-giant-price]").forEach((giantEl) => {
      const plano = CONFIG.PLANOS[giantEl.getAttribute("data-giant-price")];
      if (!plano) return;
      const preco = plano.PRECO;
      const parts = brl.formatToParts(preco);
      const currency = parts.find((p) => p.type === "currency")?.value || "R$";
      const integer = parts
        .filter((p) => p.type === "integer" || p.type === "group")
        .map((p) => p.value)
        .join("");
      const decimal = parts.find((p) => p.type === "decimal")?.value || ",";
      const fraction = parts.find((p) => p.type === "fraction")?.value || "00";

      giantEl.textContent = "";
      giantEl.setAttribute("aria-label", brl.format(preco));

      const spanCurr = document.createElement("span");
      spanCurr.className = "giant-currency";
      spanCurr.textContent = currency;

      const spanInt = document.createElement("span");
      spanInt.className = "giant-int";
      spanInt.textContent = integer;

      const spanCents = document.createElement("span");
      spanCents.className = "giant-cents";
      spanCents.textContent = `${decimal}${fraction}`;

      giantEl.append(spanCurr, spanInt, spanCents);
    });
  }

  function setupAnchor() {
    const block = document.getElementById("anchor-block");
    const labelEl = document.getElementById("anchor-label");
    const valueEl = document.getElementById("anchor-value");
    if (!block || !labelEl || !valueEl) return;

    const modo = CONFIG.ANCORA?.MODO || "somados";
    const foiCobrado = CONFIG.ANCORA?.PRECO_ANTERIOR_FOI_COBRADO === true;

    if (modo === "nenhum") {
      block.hidden = true;
      return;
    }

    block.hidden = false;
    valueEl.textContent = brl.format(CONFIG.ANCORA.VALOR);

    if (modo === "de-por") {
      if (foiCobrado) {
        labelEl.textContent = "De";
        return;
      }
      console.warn(
        'Papelão Gigante: CONFIG.ANCORA.MODO="de-por" exige PRECO_ANTERIOR_FOI_COBRADO=true. Voltando para "Valor dos itens somados".'
      );
    }

    labelEl.textContent = "Valor dos itens somados";
  }

  function setupAuthor() {
    const section = document.getElementById("autora-section");
    const nomeEl = document.getElementById("autora-nome");
    const textoEl = document.getElementById("autora-texto");
    const fotoEl = document.getElementById("autora-foto");
    if (!section || !nomeEl || !textoEl || !fotoEl) return;

    const nome = (CONFIG.AUTORA?.NOME || "").trim();
    if (!nome) {
      section.hidden = true;
      return;
    }

    nomeEl.textContent = nome;
    textoEl.textContent = CONFIG.AUTORA.TEXTO || "";
    fotoEl.src = CONFIG.AUTORA.FOTO || "assets/autora.webp";
    fotoEl.alt = `Foto de ${nome}`;
    section.hidden = false;
  }

  function setupGallery() {
    const grid = document.getElementById("galeria-grid");
    if (!grid) return;

    const hasRealGallery = Array.isArray(CONFIG.GALERIA) && CONFIG.GALERIA.length > 0;
    const items = hasRealGallery
      ? CONFIG.GALERIA
      : [
          { src: "assets/projeto-1.webp", legenda: "foto real do brinquedo montado" },
          { src: "assets/projeto-2.webp", legenda: "foto real do brinquedo montado" },
          { src: "assets/projeto-3.webp", legenda: "foto real do brinquedo montado" },
          { src: "assets/projeto-4.webp", legenda: "foto real do brinquedo montado" },
          { src: "assets/projeto-5.webp", legenda: "foto real do brinquedo montado" },
          { src: "assets/projeto-6.webp", legenda: "foto real do brinquedo montado" }
        ];

    grid.textContent = "";
    items.forEach((item) => {
      const figure = document.createElement("figure");
      figure.className = "gallery-item";

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.legenda || "Brinquedo de papelão feito em casa";
      img.width = 480;
      img.height = 360;
      img.loading = "lazy";
      img.decoding = "async";

      const caption = document.createElement("figcaption");
      caption.textContent = item.legenda || "";

      figure.append(img, caption);
      grid.appendChild(figure);
    });
  }

  function setupTestimonials() {
    const block = document.getElementById("depoimentos-block");
    const list = document.getElementById("depoimentos-list");
    if (!block || !list) return;

    if (!Array.isArray(CONFIG.DEPOIMENTOS) || CONFIG.DEPOIMENTOS.length === 0) {
      block.hidden = true;
      return;
    }

    list.textContent = "";
    CONFIG.DEPOIMENTOS.forEach((dep) => {
      const card = document.createElement("article");
      card.className = "testimonial-card";

      const header = document.createElement("div");
      header.className = "testimonial-header";

      if (dep.foto) {
        const avatar = document.createElement("img");
        avatar.src = dep.foto;
        avatar.alt = dep.nome || "";
        avatar.width = 44;
        avatar.height = 44;
        avatar.loading = "lazy";
        avatar.decoding = "async";
        header.appendChild(avatar);
      }

      const info = document.createElement("div");
      const nameEl = document.createElement("p");
      nameEl.className = "testimonial-name";
      nameEl.textContent = dep.nome || "";

      const cityEl = document.createElement("p");
      cityEl.className = "testimonial-city";
      cityEl.textContent = dep.cidade || "";

      info.append(nameEl, cityEl);
      header.appendChild(info);

      const textEl = document.createElement("p");
      textEl.className = "testimonial-text";
      textEl.textContent = dep.texto || "";

      card.append(header, textEl);
      list.appendChild(card);
    });

    block.hidden = false;
  }

  function buildCheckoutUrl(baseUrl) {
    const trackedKeys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "fbclid",
      "src",
      "sck"
    ];

    let destUrl;
    try {
      destUrl = new URL(baseUrl);
    } catch {
      return baseUrl;
    }

    const currentParams = new URLSearchParams(window.location.search);
    trackedKeys.forEach((key) => {
      const value = currentParams.get(key);
      if (value !== null && value !== "") {
        destUrl.searchParams.set(key, value);
      }
    });

    return destUrl.toString();
  }

  function setupCtaLinks(trackInitiateCheckout) {
    // Botões da página: rolam suavemente até o card do plano básico
    const alvo = document.getElementById("plano-basico");
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-cta]").forEach((btn) => {
      btn.setAttribute("href", "#plano-basico");
      btn.setAttribute("aria-label", `Ver oferta do Plano Básico por ${formattedPrice}`);
      btn.addEventListener("click", (event) => {
        if (!alvo) return;
        event.preventDefault();
        alvo.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", "#plano-basico");
      });
    });

    // Botões dentro dos cards: vão para o checkout de cada plano
    document.querySelectorAll("[data-checkout]").forEach((btn) => {
      const plano = CONFIG.PLANOS[btn.getAttribute("data-checkout")];
      if (!plano) return;
      btn.setAttribute("href", buildCheckoutUrl(plano.CHECKOUT_URL));
      btn.setAttribute("aria-label", `Comprar ${plano.NOME} por ${brl.format(plano.PRECO)}`);
      btn.addEventListener("click", () => {
        if (typeof trackInitiateCheckout === "function") {
          trackInitiateCheckout(plano.PRECO);
        }
      });
    });
  }

  function setupMetaPixel() {
    const pixelId = (CONFIG.META_PIXEL_ID || "").trim();
    if (!pixelId || pixelId === "000000000000000") {
      return {
        trackInitiateCheckout: null
      };
    }

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", pixelId);
    window.fbq("track", "PageView");

    const offerEl = document.getElementById("oferta");
    if (offerEl && "IntersectionObserver" in window) {
      let viewed = false;
      const viewObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !viewed) {
              viewed = true;
              window.fbq("track", "ViewContent", {
                value: CONFIG.PRECO,
                currency: "BRL"
              });
              viewObserver.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      viewObserver.observe(offerEl);
    }

    return {
      trackInitiateCheckout: (valor) => {
        window.fbq("track", "InitiateCheckout", {
          value: valor,
          currency: "BRL"
        });
      }
    };
  }

  function setupLightbox() {
    const dialog = document.getElementById("photo-dialog");
    const dialogImg = document.getElementById("dialog-img");
    const dialogCaption = document.getElementById("dialog-caption");
    const closeBtn = document.getElementById("dialog-close");
    if (!dialog || !dialogImg || !dialogCaption || !closeBtn) return;

    document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const src = trigger.getAttribute("data-lightbox-src") || "";
        const caption = trigger.getAttribute("data-lightbox-caption") || "";
        dialogImg.src = src;
        dialogImg.alt = caption;
        dialogCaption.textContent = caption;
        dialog.showModal();
      });
    });

    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  function setupFaqAccordion() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      });
    });
  }

  function setupStickyBar() {
    const bar = document.getElementById("sticky-bar");
    const heroCta = document.getElementById("hero-cta");
    const offerEl = document.getElementById("oferta");
    if (!bar || !heroCta || !offerEl || !("IntersectionObserver" in window)) return;

    const stickyLink = bar.querySelector("[data-cta]");
    let heroPassed = false;
    let offerVisible = false;
    let rafPending = false;

    function renderBar() {
      const show = heroPassed && !offerVisible;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
      if (stickyLink) {
        stickyLink.setAttribute("tabindex", show ? "0" : "-1");
      }
    }

    function checkHeroPassed() {
      heroPassed = heroCta.getBoundingClientRect().bottom < 0;
      renderBar();
    }

    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        heroPassed = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        renderBar();
      });
    });

    const offerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          offerVisible = entry.isIntersecting;
          renderBar();
        });
      },
      { threshold: 0.05 }
    );

    window.addEventListener(
      "scroll",
      () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          checkHeroPassed();
        });
      },
      { passive: true }
    );

    heroObserver.observe(heroCta);
    offerObserver.observe(offerEl);
    checkHeroPassed();
  }

  populateTextsAndPrices();
  setupAnchor();
  setupAuthor();
  setupGallery();
  setupTestimonials();

  const pixel = setupMetaPixel();
  setupCtaLinks(pixel.trackInitiateCheckout);
  setupLightbox();
  setupFaqAccordion();
  setupStickyBar();
})();
