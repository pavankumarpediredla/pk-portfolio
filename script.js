/* ═══════════════════════════════════════════════════════════════
   Pavan Kumar Pediredla — cinematic portfolio interactions
   Vanilla first. GSAP/ScrollTrigger only adds optional scroll depth.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── Year ─────────────────────────────────────────────────── */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── Scroll progress ──────────────────────────────────────── */
  var progress = document.getElementById("progress");

  function updateProgress() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, pct)) + "%";
  }

  /* ── Nav state ────────────────────────────────────────────── */
  var nav = document.getElementById("nav");
  function updateNav() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 30);
  }

  var scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      updateNav();
      updateProgress();
      heroParallax();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  updateNav();
  updateProgress();

  /* ── Mobile menu ──────────────────────────────────────────── */
  var burger = document.getElementById("burger");
  var links = document.getElementById("nav-links");

  if (burger && links) {
    var closeMenu = function () {
      links.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Open menu");
      document.body.style.overflow = "";
    };

    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ── Reveals ──────────────────────────────────────────────── */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = Number(el.dataset.delay || 0);
        el.style.setProperty("--d", String(delay));
        el.classList.add("in");
        observer.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ── Hero parallax (pointer + scroll) ─────────────────────── */
  var heroName = document.querySelector(".hero-name");
  var orbs = Array.prototype.slice.call(document.querySelectorAll(".hero-orb"));
  var pointerX = 0;
  var pointerY = 0;
  var currentX = 0;
  var currentY = 0;
  var lensActive = false;

  function heroParallax() {
    if (!heroName || reduced) return;
    var y = Math.min(window.scrollY, window.innerHeight);
    heroName.style.transform = "translate3d(0," + (y * 0.14).toFixed(1) + "px,0)";
    heroName.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.9)));
  }

  function lens() {
    if (reduced || !finePointer) return;
    currentX += (pointerX - currentX) * 0.08;
    currentY += (pointerY - currentY) * 0.08;

    orbs.forEach(function (orb, i) {
      var depth = i === 0 ? 26 : -20;
      orb.style.marginLeft = (currentX * depth / window.innerWidth).toFixed(2) + "px";
      orb.style.marginTop = (currentY * depth / window.innerHeight).toFixed(2) + "px";
    });

    requestAnimationFrame(lens);
  }

  if (finePointer && !reduced) {
    window.addEventListener("pointermove", function (event) {
      pointerX = event.clientX - window.innerWidth / 2;
      pointerY = event.clientY - window.innerHeight / 2;
      if (!lensActive) {
        lensActive = true;
        requestAnimationFrame(lens);
      }
    }, { passive: true });
  }

  /* ── Cursor ───────────────────────────────────────────────── */
  var cursor = document.getElementById("cursor");
  if (cursor && finePointer && !reduced) {
    var dot = cursor.querySelector(".cursor-dot");
    var ring = cursor.querySelector(".cursor-ring");
    var tx = window.innerWidth / 2;
    var ty = window.innerHeight / 2;
    var rx = tx;
    var ry = ty;

    window.addEventListener("pointermove", function (event) {
      tx = event.clientX;
      ty = event.clientY;
      dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0) translate(-50%,-50%)";
    }, { passive: true });

    (function followRing() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0) translate(-50%,-50%)";
      requestAnimationFrame(followRing);
    })();

    var hoverables = document.querySelectorAll("a, button, .stack-card, .mock");
    hoverables.forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("is-active"); });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("is-active"); });
    });
  }

  /* ── Card glow follows pointer ────────────────────────────── */
  document.querySelectorAll("[data-glow]").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (event.clientX - rect.left) + "px");
      card.style.setProperty("--my", (event.clientY - rect.top) + "px");
    }, { passive: true });
  });

  /* ── 3D tilt on project screens ───────────────────────────── */
  if (finePointer && !reduced) {
    document.querySelectorAll("[data-tilt]").forEach(function (wrap) {
      var panel = wrap.querySelector(".mock");
      if (!panel) return;

      wrap.addEventListener("pointermove", function (event) {
        var rect = wrap.getBoundingClientRect();
        var nx = (event.clientX - rect.left) / rect.width - 0.5;
        var ny = (event.clientY - rect.top) / rect.height - 0.5;
        var flip = panel.classList.contains("mock-b") || panel.classList.contains("mock-c") ? -1 : 1;
        panel.style.transition = "transform 0.12s linear, box-shadow 0.6s ease, border-color 0.6s";
        panel.style.transform =
          "rotateY(" + (flip * 11 - nx * 10).toFixed(2) + "deg) rotateX(" + (5 - ny * 9).toFixed(2) + "deg) translateZ(0)";
      }, { passive: true });

      wrap.addEventListener("pointerleave", function () {
        panel.style.transition = "";
        panel.style.transform = "";
      });
    });
  }

  /* ── Particle field ───────────────────────────────────────── */
  var canvas = document.getElementById("particles");
  if (canvas && !reduced) {
    var ctx = canvas.getContext("2d");
    var particles = [];
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var visible = true;

    function sizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function buildParticles() {
      var count = width < 700 ? 26 : Math.min(78, Math.round(width / 20));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.7 + 0.5,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -(Math.random() * 0.26 + 0.05),
          a: Math.random() * 0.5 + 0.18,
          warm: Math.random() > 0.32
        });
      }
    }

    function draw() {
      if (!visible) {
        requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) { p.y = height + 8; p.x = Math.random() * width; }
        if (p.x < -10) p.x = width + 8;
        if (p.x > width + 10) p.x = -8;

        ctx.beginPath();
        ctx.fillStyle = p.warm
          ? "rgba(255, 118, 70, " + p.a + ")"
          : "rgba(244, 240, 234, " + (p.a * 0.6) + ")";
        ctx.shadowColor = "rgba(255, 72, 31, 0.85)";
        ctx.shadowBlur = p.warm ? 10 : 4;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    }

    sizeCanvas();
    buildParticles();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }, { threshold: 0 }).observe(canvas);
    }

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        sizeCanvas();
        buildParticles();
      }, 180);
    });

    requestAnimationFrame(draw);
  }

  /* ── GSAP scroll depth (optional enhancement) ─────────────── */
  function initGsap() {
    if (!window.gsap || !window.ScrollTrigger || reduced) return;

    try {
      var gsap = window.gsap;
      gsap.registerPlugin(window.ScrollTrigger);

      document.querySelectorAll(".film-visual").forEach(function (visual) {
        gsap.fromTo(visual, { y: 46 }, {
          y: -46,
          ease: "none",
          scrollTrigger: {
            trigger: visual.closest(".film"),
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8
          }
        });
      });

      document.querySelectorAll(".film-text h3, .head-title").forEach(function (title) {
        gsap.from(title, {
          y: 26,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: title, start: "top 88%", once: true }
        });
      });

      document.querySelectorAll(".stat strong").forEach(function (num) {
        gsap.from(num, {
          scale: 0.86,
          opacity: 0,
          transformOrigin: "left bottom",
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: num, start: "top 92%", once: true }
        });
      });
    } catch (error) {
      /* Motion is decoration here — never let it block the page. */
      console.warn("Scroll animations unavailable:", error);
    }
  }

  window.addEventListener("load", initGsap);
})();
