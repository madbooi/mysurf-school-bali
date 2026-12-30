(() => {
  const WA = "6287823461329";
  let lang = "en";

  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];

  if (!reducedMotion && hasLenis) {
    const lenis = new window.Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Bespoke surf-zine GSAP motion (Mysurf: punchy wave-pop SplitText + scrubbed hero zoom + card swell)
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    const tl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-media img", { scale: 1.12, duration: 1.2, clearProps: "transform" }, 0)
      .from(".hero-kicker", { y: 12, opacity: 0, duration: 0.45, clearProps: "transform,opacity" }, 0.12);
    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "words", mask: "words" });
      splits.push(sp);
      tl.from(sp.words, { yPercent: 112, duration: 0.72, stagger: 0.045, ease: "back.out(1.2)", clearProps: "transform" }, 0.18);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.72, clearProps: "transform" }, 0.18);
    }
    tl.from(".hero-lead", { y: 16, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, 0.42)
      .from(".hero-actions > *", { y: 14, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: "transform,opacity" }, 0.5)
      .from(".trust-item", { y: 14, opacity: 0, duration: 0.45, stagger: 0.06, clearProps: "transform,opacity" }, 0.56);

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.72, ease: "power3.out", clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".surf-card", {
      y: 28, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".cards-3", start: "top 85%", once: true }
    });

    window.gsap.from(".photo-stack img", {
      y: 24, opacity: 0, duration: 0.65, stagger: 0.1, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".photo-stack", start: "top 85%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  burger?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    mobileNav.setAttribute("aria-hidden", String(!open));
  });
  mobileNav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    burger?.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
  }));

  const mDate = document.getElementById("mDate");
  if (mDate) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    mDate.min = new Date().toISOString().split("T")[0];
    mDate.value = d.toISOString().split("T")[0];
  }

  const mSession = document.getElementById("mSession");
  document.querySelectorAll(".card-cta").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (mSession && btn.dataset.session) mSession.value = btn.dataset.session;
      document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  const dict = window.SITE_I18N || {};

  document.getElementById("surfForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const sess = mSession?.value || "Surf Lesson";
    const dt = mDate?.value || "";
    const surfers = document.getElementById("mSurfers")?.value || "2";
    const prefLang = document.getElementById("mLang")?.value || "English";
    const name = document.getElementById("mName")?.value.trim();
    const pickup = document.getElementById("mPickup")?.checked;
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(name, sess, dt, surfers, prefLang, pickup) : [
      "Hi Mysurf School Bali,",
      name ? `My name is ${name}. I'd like to book a surf session:` : "I'd like to book a surf session:",
      `Program: ${sess}`, dt ? `Preferred date: ${dt}` : null, `Surfers: ${surfers}`,
      `Instructor language: ${prefLang}`,
      pickup ? "Also interested in hotel pickup in Legian/Kuta/Seminyak." : null,
      "What is the best tide time and rate? Thanks!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
  };
  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
  } catch {}
})();
