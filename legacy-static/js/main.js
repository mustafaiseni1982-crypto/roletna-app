(function () {
  const LANG_KEY = "roletna_lang";
  const THEME_KEY = "roletna_theme";

  function getLang() {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored && window.I18N[stored]) return stored;
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    if (nav === "sq") return "sq";
    if (nav === "mk") return "mk";
    return "en";
  }

  function fillContactDetails(code) {
    const c = window.ROLETNA_CONFIG;
    if (!c) return;
    const phoneEl = document.getElementById("phone-display");
    const telLink = document.getElementById("contact-tel");
    if (phoneEl) phoneEl.textContent = c.phoneDisplay || "";
    if (telLink) telLink.href = "tel:" + String(c.phoneTel || "").replace(/\s/g, "");
    const emEl = document.getElementById("email-display");
    if (emEl) {
      emEl.textContent = c.email || "";
      emEl.href = "mailto:" + (c.email || "");
    }
    const addrEl = document.getElementById("contact-address-text");
    if (addrEl && c.address) {
      addrEl.textContent = c.address[code] || c.address.en || "";
    }
    const waContact = document.getElementById("contact-wa-link");
    if (waContact) {
      const pre =
        code === "mk"
          ? "Поздрав! Сакам понуда за ролетни од Roletna Alumini."
          : code === "sq"
            ? "Përshëndetje! Dua ofertë nga Roletna Alumini."
            : "Hello! I would like a quote from Roletna Alumini.";
      waContact.href =
        "https://wa.me/" + String(c.whatsapp || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(pre);
    }
  }

  function setLang(code) {
    if (!window.I18N[code]) return;
    localStorage.setItem(LANG_KEY, code);
    document.documentElement.lang = code === "mk" ? "mk" : code === "sq" ? "sq" : "en";
    applyTranslations(code);
    fillContactDetails(code);
    document.querySelectorAll(".lang-switch button").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.lang === code ? "true" : "false");
    });
    bindHeroWa();
  }

  function t(code, key) {
    const pack = window.I18N[code] || window.I18N.en;
    return pack[key] != null ? pack[key] : window.I18N.en[key] || key;
  }

  function applyTranslations(code) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(code, key);
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        if (el.hasAttribute("data-i18n-placeholder")) {
          el.placeholder = t(code, el.getAttribute("data-i18n-placeholder"));
        }
      } else {
        el.textContent = val;
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.placeholder = t(code, key);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      // Prefer textContent to avoid XSS from injected translation packs.
      el.textContent = t(code, key);
    });
    const title = document.querySelector("title[data-i18n-title]");
    if (title) {
      const tk = title.getAttribute("data-i18n-title");
      document.title = t(code, tk);
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta && meta.hasAttribute("data-i18n-desc")) {
      meta.setAttribute("content", t(code, meta.getAttribute("data-i18n-desc")));
    }
  }

  function getFormPayload() {
    const w = document.getElementById("f-width")?.value?.trim() || "—";
    const h = document.getElementById("f-height")?.value?.trim() || "—";
    const color = document.getElementById("f-color")?.selectedOptions[0]?.text || "—";
    const type = document.getElementById("f-type")?.selectedOptions[0]?.text || "—";
    const name = document.getElementById("f-name")?.value?.trim() || "—";
    const phone = document.getElementById("f-phone")?.value?.trim() || "—";
    const msg = document.getElementById("f-msg")?.value?.trim() || "—";
    return { w, h, color, type, name, phone, msg };
  }

  function buildMessage(lang) {
    const p = getFormPayload();
    const L = window.I18N[lang] || window.I18N.en;
    return [
      "Roletna Alumini — " + (L.quoteTitle || "Quote"),
      "",
      (L.lblWidth || "Width") + ": " + p.w + " cm",
      (L.lblHeight || "Height") + ": " + p.h + " cm",
      (L.lblColor || "Color") + ": " + p.color,
      (L.lblType || "Type") + ": " + p.type,
      (L.lblName || "Name") + ": " + p.name,
      (L.lblPhone || "Phone") + ": " + p.phone,
      "",
      (L.lblMsg || "Message") + ":",
      p.msg,
    ].join("\n");
  }

  function openMailto() {
    const cfg = window.ROLETNA_CONFIG;
    if (!cfg?.email) return;
    const lang = getLang();
    const subject = encodeURIComponent("Roletna Alumini — " + t(lang, "quoteTitle"));
    const body = encodeURIComponent(buildMessage(lang));
    window.location.href = "mailto:" + cfg.email + "?subject=" + subject + "&body=" + body;
  }

  function openWhatsApp() {
    const cfg = window.ROLETNA_CONFIG;
    if (!cfg?.whatsapp) return;
    const lang = getLang();
    const text = encodeURIComponent(buildMessage(lang));
    window.open("https://wa.me/" + cfg.whatsapp.replace(/\D/g, "") + "?text=" + text, "_blank");
  }

  function waLink(text) {
    const cfg = window.ROLETNA_CONFIG;
    return "https://wa.me/" + (cfg?.whatsapp || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(text);
  }

  function calcEstimate() {
    const cfg = window.ROLETNA_CONFIG || {};
    const base = Number(cfg.pricePerM2) || 42;
    const motor = Number(cfg.motorizedAddon) || 95;
    const wCm = parseFloat(document.getElementById("calc-width")?.value);
    const hCm = parseFloat(document.getElementById("calc-height")?.value);
    const color = document.getElementById("calc-color")?.value;
    const type = document.getElementById("calc-type")?.value;
    const lang = getLang();
    const resultEl = document.getElementById("calc-result-value");
    const wrap = document.getElementById("calc-result-wrap");
    if (!resultEl || !wrap) return;
    if (!wCm || !hCm || wCm < 30 || hCm < 30) {
      wrap.hidden = true;
      return;
    }
    const m2 = (wCm / 100) * (hCm / 100);
    let mult = 1;
    if (color === "silver") mult = 1.05;
    if (color === "anthracite") mult = 1.08;
    let total = m2 * base * mult;
    if (type === "motorized") total += motor;
    total = Math.round(total);
    resultEl.textContent = "€ " + total.toLocaleString();
    wrap.hidden = false;
  }

  function initHeader() {
    const header = document.querySelector(".site-header");
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    const toggle = document.querySelector(".nav-toggle");
    const mobile = document.querySelector(".mobile-nav");
    if (!toggle || !mobile) return;
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      mobile.classList.toggle("open", !open);
      document.body.classList.toggle("menu-open", !open);
    });
    mobile.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        mobile.classList.remove("open");
        document.body.classList.remove("menu-open");
      });
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light") document.body.classList.add("light-mode");
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        localStorage.setItem(
          THEME_KEY,
          document.body.classList.contains("light-mode") ? "light" : "dark"
        );
      });
    });
  }

  function initLang() {
    document.querySelectorAll(".lang-switch button").forEach((btn) => {
      btn.addEventListener("click", () => setLang(btn.dataset.lang));
    });
    setLang(getLang());
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }

  function bindHeroWa() {
    const lang = getLang();
    const short =
      lang === "mk"
        ? "Поздрав! Сакам понуда за алуминиумски ролетни."
        : lang === "sq"
          ? "Përshëndetje! Dua një ofertë për roletna alumini."
          : "Hello! I would like a quote for aluminum roller shutters.";
    document.querySelectorAll("[data-wa-prefill]").forEach((a) => {
      a.href = waLink(short);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initMobileNav();
    initTheme();
    initLang();
    initReveal();
    bindHeroWa();

    document.getElementById("btn-send-email")?.addEventListener("click", (e) => {
      e.preventDefault();
      openMailto();
    });
    document.getElementById("btn-send-wa")?.addEventListener("click", (e) => {
      e.preventDefault();
      openWhatsApp();
    });
    document.getElementById("btn-calc")?.addEventListener("click", (e) => {
      e.preventDefault();
      calcEstimate();
    });

    ["calc-width", "calc-height", "calc-color", "calc-type"].forEach((id) => {
      document.getElementById(id)?.addEventListener("change", calcEstimate);
      document.getElementById(id)?.addEventListener("input", calcEstimate);
    });
  });
})();
