/* ============================================================
   JOO LEE CHAN — motion & interaction
   (scroll/timeout driven; no reliance on IntersectionObserver or
    requestAnimationFrame for critical visibility)
   ============================================================ */
(function () {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js"); // confirm JS so reveal CSS can hide-then-show
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    const nav = document.querySelector(".nav");
    const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
    const countEls = Array.from(document.querySelectorAll("[data-count]"));
    const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
    const counted = new WeakSet();

    /* ---- nav scrolled state ---- */
    function onScrollNav() {
      if (window.scrollY > 40) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    }

    /* ---- count-up ---- */
    function animateCount(el) {
      if (counted.has(el)) return;
      counted.add(el);
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || "";
      if (reduced) { el.textContent = target + suffix; return; }
      const dur = 1500, start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) setTimeout(() => tick(performance.now()), 16);
      }
      tick(start);
    }

    /* ---- reveal + count on scroll position ---- */
    function inView(el, frac) {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return r.top < vh * frac && r.bottom > 0;
    }
    function check() {
      for (let i = revealEls.length - 1; i >= 0; i--) {
        const el = revealEls[i];
        if (inView(el, 0.92)) { el.classList.add("in"); revealEls.splice(i, 1); }
      }
      for (let i = countEls.length - 1; i >= 0; i--) {
        const el = countEls[i];
        if (inView(el, 0.85)) { animateCount(el); countEls.splice(i, 1); }
      }
    }

    /* ---- parallax ---- */
    function applyParallax() {
      if (reduced) return;
      const motion = root.getAttribute("data-motion") || "lively";
      const scale = motion === "cinematic" ? 1.6 : motion === "subtle" ? 0.4 : 1;
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.15;
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = "translate3d(0," + (-offset * speed * 100 * scale).toFixed(2) + "px,0)";
      });
    }

    let scheduled = false;
    function onScroll() {
      onScrollNav();
      check();
      if (!scheduled) {
        scheduled = true;
        (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () {
          applyParallax(); scheduled = false;
        });
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    /* initial passes (covers paused-rAF / non-firing-IO preview contexts) */
    onScrollNav();
    check();
    applyParallax();
    [60, 200, 600, 1200].forEach((t) => setTimeout(check, t));
    // hard safety: if transitions are frozen (offscreen/paused timeline),
    // force in-view content visible instantly without spoiling scroll reveals.
    setTimeout(function () {
      const vh = window.innerHeight;
      document.querySelectorAll("[data-reveal]").forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.top < vh && parseFloat(getComputedStyle(el).opacity) < 0.9) {
          el.style.transition = "none";
          el.classList.add("in");
          setTimeout(() => { el.style.transition = ""; }, 30);
        }
      });
      document.querySelectorAll(".reveal-char").forEach(function (el) {
        if (parseFloat(getComputedStyle(el).opacity) < 0.9) {
          el.style.animation = "none"; el.style.opacity = "1"; el.style.transform = "none";
        }
      });
    }, 2600);

    /* ---- hero letter reveal ---- */
    const hero = document.querySelector(".hero");
    document.querySelectorAll("[data-split]").forEach(function (el) {
      const text = el.textContent;
      el.textContent = "";
      const base = el.dataset.delayBase ? +el.dataset.delayBase : 0;
      let i = 0;
      for (const ch of text) {
        const span = document.createElement("span");
        span.className = "reveal-char";
        span.textContent = ch === " " ? "\u00A0" : ch;
        span.style.setProperty("--cd", (i * 42 + base) + "ms");
        el.appendChild(span);
        i++;
      }
    });
    setTimeout(function () { if (hero) hero.classList.add("lit"); }, 80);

    /* ---- active nav link ---- */
    const navLinks = Array.from(document.querySelectorAll(".nav__links a[href^='#']"));
    function highlight() {
      let active = null;
      navLinks.forEach((a) => {
        const sec = document.querySelector(a.getAttribute("href"));
        if (sec) {
          const r = sec.getBoundingClientRect();
          if (r.top <= window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.4) active = a;
        }
      });
      navLinks.forEach((a) => { a.style.color = a === active ? "var(--accent)" : ""; });
    }
    window.addEventListener("scroll", highlight, { passive: true });
    highlight();

    /* ---- smooth anchor scroll ---- */
    document.querySelectorAll("a[href^='#']").forEach(function (a) {
      a.addEventListener("click", function (ev) {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const tgt = document.querySelector(id);
        if (tgt) {
          ev.preventDefault();
          const y = tgt.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
        }
      });
    });
  });
})();
