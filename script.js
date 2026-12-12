/* ============================================================
   HAPPY BIRTHDAY, KONCCET — script.js
   Pure vanilla interactions, particles, 3D cake & music
   ============================================================ */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const TAU = Math.PI * 2;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  const CONFETTI_COLORS = ["#f78fb9", "#f7b6d2", "#c9a7ff", "#a9d6ff", "#ffd0b3", "#ffe7a8", "#fff7f0", "#a8e6cf"];
  const HEART_COLORS = ["#f77fa9", "#ff9fc4", "#e96d9f", "#c9a7ff", "#ffb3c9"];
  const STAR_COLORS = ["#ffe9a8", "#fff4d6", "#c9a7ff", "#a9d6ff", "#ffc7dd"];

  function fitCanvas(canvas) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function drawHeart(ctx, x, y, size, color, rotation = 0, alpha = 1) {
    const s = size / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.92);
    ctx.bezierCurveTo(-s * 0.18, s * 0.62, -s * 1.12, s * 0.28, -s * 1.12, -s * 0.24);
    ctx.bezierCurveTo(-s * 1.12, -s * 0.9, -s * 0.24, -s * 1.04, 0, -s * 0.44);
    ctx.bezierCurveTo(s * 0.24, -s * 1.04, s * 1.12, -s * 0.9, s * 1.12, -s * 0.24);
    ctx.bezierCurveTo(s * 1.12, s * 0.28, s * 0.18, s * 0.62, 0, s * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawStar(ctx, x, y, radius, color, rotation = 0, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.44;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ---------- Confetti & floating hearts ---------- */
  const fx = {
    canvas: $("#fxCanvas"),
    ctx: null,
    width: 0,
    height: 0,
    particles: [],
    raf: 0,
    last: 0,

    init() {
      if (!this.canvas) return;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    },

    resize() {
      const fit = fitCanvas(this.canvas);
      if (!fit) return;
      this.ctx = fit.ctx;
      this.width = fit.width;
      this.height = fit.height;
    },

    createParticle(kind, x, y, options = {}) {
      const angle = options.angle ?? rand(0, TAU);
      const speed = options.speed ?? rand(3, 10);
      const color =
        kind === "heart" ? pick(HEART_COLORS) : kind === "star" ? pick(STAR_COLORS) : pick(CONFETTI_COLORS);
      return {
        kind,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (options.lift || 0),
        gravity: kind === "confetti" ? rand(0.13, 0.24) : rand(0.015, 0.055),
        drag: kind === "confetti" ? rand(0.982, 0.994) : rand(0.988, 0.997),
        color,
        width: rand(4, 9),
        height: rand(7, 15),
        size: rand(7, 17),
        rotation: rand(0, TAU),
        spin: rand(-0.24, 0.24),
        wobble: rand(0, TAU),
        wobbleSpeed: rand(0.03, 0.09),
        alpha: 1,
        fade: kind === "confetti" ? rand(0.0035, 0.007) : rand(0.0025, 0.0055),
        time: 0,
      };
    },

    burst(x, y, options = {}) {
      if (!this.ctx) this.resize();
      if (!this.ctx) return;
      const amount = Math.round((options.count || 50) * (reducedMotion ? 0.35 : 1));
      const power = options.power || 13;
      const spread = options.spread || TAU;
      const baseAngle = options.angle ?? 0;
      const types = options.types || ["confetti", "heart", "star"];
      for (let i = 0; i < amount; i++) {
        const angle = baseAngle + rand(-spread / 2, spread / 2);
        const kind = pick(types);
        this.particles.push(
          this.createParticle(kind, x, y, {
            angle,
            speed: rand(power * 0.3, power),
            lift: options.lift || 0,
          })
        );
      }
      if (this.particles.length > 520) {
        this.particles.splice(0, this.particles.length - 520);
      }
      this.start();
    },

    hearts(x, y, count = 16) {
      this.burst(x, y, {
        count,
        power: 8,
        spread: Math.PI * 1.4,
        angle: -Math.PI / 2,
        lift: 2.2,
        types: ["heart", "heart", "star"],
      });
    },

    celebrate() {
      const midX = this.width / 2;
      const midY = this.height * 0.4;
      this.burst(midX, midY, {
        count: 110,
        power: 18,
        spread: TAU,
        types: ["confetti", "confetti", "heart", "star"],
      });
      window.setTimeout(() => {
        this.burst(this.width * 0.18, this.height * 0.3, { count: 34, power: 13, types: ["heart", "star"] });
        this.burst(this.width * 0.82, this.height * 0.32, { count: 34, power: 13, types: ["confetti", "heart"] });
      }, 180);
    },

    start() {
      if (this.raf) return;
      this.last = performance.now();
      this.raf = requestAnimationFrame((time) => this.frame(time));
    },

    frame(time) {
      if (!this.ctx) {
        this.raf = 0;
        return;
      }
      const dt = clamp((time - this.last) / 16.667, 0.2, 2.4) || 1;
      this.last = time;
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.time += dt;
        p.vx *= Math.pow(p.drag, dt);
        p.vy *= Math.pow(p.drag, dt);
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;
        p.wobble += p.wobbleSpeed * dt;
        p.alpha -= p.fade * dt;

        if (p.kind !== "confetti") {
          p.x += Math.sin(p.wobble) * 0.35 * dt;
        }

        if (
          p.alpha <= 0 ||
          p.y > this.height + 60 ||
          p.x < -80 ||
          p.x > this.width + 80 ||
          (p.kind === "confetti" && p.time > 700)
        ) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.globalAlpha = p.alpha;
        if (p.kind === "heart") {
          this.ctx.globalAlpha = 1;
          drawHeart(this.ctx, p.x, p.y, p.size, p.color, p.rotation, p.alpha);
        } else if (p.kind === "star") {
          this.ctx.globalAlpha = 1;
          drawStar(this.ctx, p.x, p.y, p.size * 0.7, p.color, p.rotation, p.alpha);
        } else {
          this.ctx.save();
          this.ctx.translate(p.x, p.y);
          this.ctx.rotate(p.rotation);
          this.ctx.fillStyle = p.color;
          const flutter = 0.35 + Math.abs(Math.sin(p.wobble)) * 0.65;
          this.ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height * flutter);
          this.ctx.restore();
        }
      }
      this.ctx.globalAlpha = 1;

      if (this.particles.length > 0) {
        this.raf = requestAnimationFrame((nextTime) => this.frame(nextTime));
      } else {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.raf = 0;
      }
    },
  };

  /* ---------- Opening sky ---------- */
  const sky = {
    canvas: $("#introCanvas"),
    ctx: null,
    width: 0,
    height: 0,
    items: [],
    raf: 0,
    running: false,
    time: 0,

    init() {
      if (!this.canvas) return;
      this.resize();
      window.addEventListener("resize", () => this.resize());
      if (reducedMotion) this.paint(0);
      else this.start();
    },

    resize() {
      if (this.canvas && this.canvas.hidden) return;
      const fit = fitCanvas(this.canvas);
      if (!fit) return;
      this.ctx = fit.ctx;
      this.width = fit.width;
      this.height = fit.height;
      this.build();
      if (!this.running && reducedMotion) this.paint(0);
    },

    build() {
      this.items = [];
      const area = this.width * this.height;
      const starCount = Math.round(clamp(area / 17000, 26, 72));
      const heartCount = Math.round(clamp(area / 90000, 7, 18));

      for (let i = 0; i < starCount; i++) {
        this.items.push({
          type: "star",
          x: rand(0, this.width),
          y: rand(0, this.height),
          size: rand(0.7, 2.6),
          phase: rand(0, TAU),
          speed: rand(0.35, 1.1),
          drift: rand(0.02, 0.16),
          color: pick(["#ffffff", "#ffd9ea", "#e8dcff", "#d9edff"]),
          rotation: rand(0, TAU),
        });
      }
      for (let i = 0; i < heartCount; i++) {
        this.items.push({
          type: "heart",
          x: rand(0, this.width),
          y: rand(0, this.height),
          size: rand(8, 20),
          phase: rand(0, TAU),
          speed: rand(0.1, 0.32),
          drift: rand(0.3, 0.9),
          color: pick(["rgba(247,143,185,0.55)", "rgba(201,167,255,0.5)", "rgba(255,255,255,0.65)"]),
          rotation: rand(-0.4, 0.4),
        });
      }
    },

    paint(seconds) {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const item of this.items) {
        if (item.type === "star") {
          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(seconds * item.speed + item.phase));
          const x = item.x + Math.sin(seconds * 0.08 + item.phase) * 8;
          const y = (item.y + seconds * item.drift * 6) % (this.height + 20);
          this.ctx.globalAlpha = twinkle;
          this.ctx.fillStyle = item.color;
          this.ctx.beginPath();
          this.ctx.arc(x, y, item.size, 0, TAU);
          this.ctx.fill();
          if (item.size > 2) {
            this.ctx.save();
            this.ctx.translate(x, y);
            this.ctx.rotate(item.rotation + seconds * 0.04);
            drawStar(this.ctx, 0, 0, item.size * 2.6, item.color, 0, 0.7);
            this.ctx.restore();
          }
        } else {
          const y = (item.y - seconds * item.drift * 7 + this.height + 40) % (this.height + 40);
          const x = item.x + Math.sin(seconds * item.speed + item.phase) * 18;
          const alpha = 0.24 + 0.36 * (0.5 + 0.5 * Math.sin(seconds * 0.75 + item.phase));
          drawHeart(this.ctx, x, y, item.size, item.color, item.rotation + Math.sin(seconds * 0.3) * 0.08, alpha);
        }
      }
      this.ctx.globalAlpha = 1;
    },

    start() {
      if (this.running || !this.canvas || this.canvas.hidden) return;
      this.running = true;
      const frame = (time) => {
        if (!this.running) return;
        this.time = time / 1000;
        this.paint(this.time);
        this.raf = requestAnimationFrame(frame);
      };
      this.raf = requestAnimationFrame(frame);
    },

    stop() {
      this.running = false;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
    },
  };

  /* ---------- Scroll reveal ---------- */
  let revealObserver = null;

  function initReveal() {
    const targets = $$("[data-reveal]");
    if (!targets.length) return;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (revealObserver) return;

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    targets.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 3D tilt ---------- */
  function initTilt() {
    if (reducedMotion || coarsePointer) return;

    $$("[data-tilt]").forEach((el) => {
      const isGift = el.classList.contains("gift-wrap");
      const base = isGift ? "translateX(-50%) " : "";
      const strength = isGift ? 6 : 10;

      const move = (event) => {
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.transition = "transform 0.18s ease-out";
        el.style.transform = `${base}perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(
          px * strength * 1.2
        ).toFixed(2)}deg)`;
      };

      const reset = () => {
        el.style.transition = "transform 0.65s cubic-bezier(0.22, 0.68, 0.32, 1)";
        el.style.transform = `${base}perspective(900px) rotateX(0deg) rotateY(0deg)`;
      };

      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", reset);
      el.addEventListener("pointercancel", reset);
    });
  }

  /* ---------- Light parallax ---------- */
  function initParallax() {
    if (reducedMotion || coarsePointer) return;
    const art = $(".art-scene");
    if (!art) return;

    let ticking = false;
    const update = () => {
      const shift = clamp(window.scrollY * -0.05, -52, 0);
      art.style.translate = `0 ${shift.toFixed(1)}px`;
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }

  /* ---------- Opening overlay ---------- */
  const intro = $("#intro");
  const typedName = $("#typedName");
  const openSurpriseBtn = $("#openSurprise");
  const siteShell = $("#siteShell");
  let siteOpened = false;

  function typeName() {
    if (!typedName) return;
    const name = "Konccet";
    if (reducedMotion) {
      typedName.textContent = name;
      return;
    }
    let index = 0;
    const step = () => {
      index += 1;
      typedName.textContent = name.slice(0, index);
      if (index < name.length) window.setTimeout(step, 118);
    };
    window.setTimeout(step, 620);
  }

  function openSurprise() {
    if (siteOpened) return;
    siteOpened = true;

    intro?.classList.add("is-exiting");
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-ready");
    siteShell?.removeAttribute("inert");
    intro?.setAttribute("aria-hidden", "true");

    fx.celebrate();
    window.setTimeout(() => {
      fx.hearts(window.innerWidth * 0.5, window.innerHeight * 0.72, 22);
    }, 160);
    window.setTimeout(() => {
      sky.stop();
      if (intro) intro.hidden = true;
    }, reducedMotion ? 80 : 920);
    window.setTimeout(() => {
      initReveal();
      const brand = $(".brand");
      if (brand) brand.focus({ preventScroll: true });
    }, 320);
    window.setTimeout(() => {
      fireworks.resize();
    }, 1500);
  }

  function initIntro() {
    typeName();
    openSurpriseBtn?.addEventListener("click", openSurprise);
    document.addEventListener("keydown", (event) => {
      if (siteOpened) return;
      if (event.key === "Tab") {
        event.preventDefault();
        openSurpriseBtn?.focus();
      }
    });
    window.setTimeout(() => openSurpriseBtn?.focus({ preventScroll: true }), 900);
  }

  /* ---------- Birthday cake ---------- */
  function initCake() {
    const scene = $("#cakeScene");
    const rotor = $("#cakeRotor");
    const cake = $("#cakeModel");
    const wishBtn = $("#wishBtn");
    const wishMessage = $("#wishMessage");
    const stage = $(".cake-stage");
    if (!scene || !rotor || !cake || !wishBtn || !stage) return;

    let targetAngle = -16;
    let currentAngle = -16;
    let dragging = false;
    let lastPointerX = 0;
    let cakeVisible = false;
    let frameId = 0;

    const setAngle = (value) => {
      targetAngle = clamp(value, -32, 32);
    };

    const frame = (time) => {
      const idle = !dragging && !reducedMotion ? Math.sin(time / 4300) * 3.2 : 0;
      currentAngle += (targetAngle + idle - currentAngle) * 0.09;
      rotor.style.setProperty("--cake-rot", `${currentAngle.toFixed(2)}deg`);
      frameId = cakeVisible ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (cakeVisible) return;
      cakeVisible = true;
      frameId = requestAnimationFrame(frame);
    };
    const stop = () => {
      cakeVisible = false;
      cancelAnimationFrame(frameId);
      frameId = 0;
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) start();
            else stop();
          });
        },
        { threshold: 0.1 }
      );
      observer.observe(scene);
    } else {
      start();
    }

    scene.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      lastPointerX = event.clientX;
      scene.classList.add("is-dragging");
      if (scene.setPointerCapture) {
        try {
          scene.setPointerCapture(event.pointerId);
        } catch (_) {
          /* ignore */
        }
      }
    });

    scene.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const delta = event.clientX - lastPointerX;
      lastPointerX = event.clientX;
      if (Math.abs(delta) > 0.4) {
        event.preventDefault();
        setAngle(targetAngle + delta * 0.28);
      }
    });

    const endDrag = () => {
      dragging = false;
      scene.classList.remove("is-dragging");
    };
    scene.addEventListener("pointerup", endDrag);
    scene.addEventListener("pointercancel", endDrag);
    scene.addEventListener("lostpointercapture", endDrag);

    scene.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setAngle(targetAngle + (event.key === "ArrowRight" ? 8 : -8));
      } else if (event.key === "Home") {
        event.preventDefault();
        setAngle(-16);
      }
    });

    const updateWishButton = (blown) => {
      wishBtn.innerHTML = blown
        ? 'Light the Candles Again <span class="btn__icon" aria-hidden="true">✨</span>'
        : 'Make a Wish <span class="btn__icon" aria-hidden="true">🕯️</span>';
    };

    const makeWish = () => {
      const isBlown = !cake.classList.contains("is-blown");
      cake.classList.toggle("is-blown", isBlown);
      stage.classList.toggle("is-blown", isBlown);
      if (wishMessage) wishMessage.hidden = !isBlown;
      updateWishButton(isBlown);

      const rect = wishBtn.getBoundingClientRect();
      if (isBlown) {
        fx.burst(rect.left + rect.width / 2, rect.top, {
          count: 80,
          power: 17,
          spread: Math.PI * 1.35,
          angle: -Math.PI / 2,
          types: ["confetti", "heart", "star", "confetti"],
        });
        window.setTimeout(() => {
          fx.hearts(window.innerWidth * 0.5, window.innerHeight * 0.42, 24);
        }, 180);
      } else {
        const cakeRect = scene.getBoundingClientRect();
        fx.burst(cakeRect.left + cakeRect.width / 2, cakeRect.top + cakeRect.height * 0.24, {
          count: 26,
          power: 8,
          spread: Math.PI * 1.1,
          angle: -Math.PI / 2,
          types: ["star", "star", "heart"],
        });
      }
    };

    wishBtn.addEventListener("click", makeWish);
  }

  /* ---------- Love letter ---------- */
  function initLetter() {
    const stage = $(".letter-stage");
    const wrap = $("#envelopeWrap");
    const envelopeBtn = $("#envelope");
    const letter = $("#loveLetter");
    const closeBtn = $("#letterClose");
    const hint = $("#letterHint");
    if (!stage || !wrap || !envelopeBtn || !letter) return;

    let letterOpen = false;

    const setLetter = (open, focusTarget) => {
      letterOpen = open;
      wrap.classList.toggle("is-open", open);
      stage.classList.toggle("is-open", open);
      envelopeBtn.setAttribute("aria-expanded", String(open));
      envelopeBtn.setAttribute(
        "aria-label",
        open ? "Tap the envelope to close" : "Tap to open — buka surat cinta untuk Konccet"
      );
      if (letter) letter.setAttribute("aria-hidden", String(!open));
      if (hint) {
        hint.textContent = open ? "Tap the envelope to close" : "Tap the envelope to open";
      }
      if (open) {
        const rect = wrap.getBoundingClientRect();
        fx.hearts(rect.left + rect.width / 2, rect.top + rect.height * 0.45, 18);
        window.setTimeout(() => {
          if (letterOpen && focusTarget) focusTarget.focus({ preventScroll: true });
        }, 640);
      } else if (focusTarget) {
        focusTarget.focus({ preventScroll: true });
      }
    };

    const toggle = () => setLetter(!letterOpen, letterOpen ? envelopeBtn : closeBtn);

    envelopeBtn.addEventListener("click", toggle);
    closeBtn?.addEventListener("click", () => {
      setLetter(false, envelopeBtn);
    });

    stage.addEventListener("click", (event) => {
      if (!letterOpen) return;
      const target = event.target;
      if (letter && letter.contains(target)) return;
      if (envelopeBtn.contains(target)) return;
      setLetter(false, envelopeBtn);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && letterOpen) {
        setLetter(false, envelopeBtn);
      }
    });
  }

  /* ---------- Gallery fallbacks ---------- */
  function initGallery() {
    $$(".polaroid__photo img").forEach((img) => {
      const markMissing = () => {
        const memory = img.closest(".memory");
        if (memory) memory.classList.add("is-missing");
      };
      if (img.complete) {
        if (img.naturalWidth === 0) markMissing();
      } else {
        img.addEventListener("error", markMissing, { once: true });
      }
    });
  }

  /* ---------- Background music ---------- */
  class MelodyPlayer {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.timer = 0;
      this.nextStart = 0;
      this.loopSeconds = 0;
    }

    start() {
      if (this.ctx) return;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) throw new Error("Web Audio is not supported");

      this.ctx = new AudioCtor();
      if (this.ctx.state === "suspended") this.ctx.resume();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.18;
      this.master.connect(this.ctx.destination);

      const delay = this.ctx.createDelay(1);
      delay.delayTime.value = 0.28;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.16;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.22;
      this.master.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(this.ctx.destination);

      const melody = [
        [0, "G4", 0.75], [0.75, "G4", 0.25], [1, "A4", 1], [2, "G4", 1], [3, "C5", 1],
        [4, "B4", 2], [6, "G4", 0.75], [6.75, "G4", 0.25], [7, "A4", 1], [8, "G4", 1],
        [9, "D5", 1], [10, "C5", 2], [12, "G4", 0.75], [12.75, "G4", 0.25], [13, "G5", 1],
        [14, "E5", 1], [15, "C5", 1], [16, "B4", 1], [17, "A4", 1], [18, "F5", 0.75],
        [18.75, "F5", 0.25], [19, "E5", 1], [20, "C5", 1], [21, "D5", 1], [22, "C5", 2.4],
      ];
      const beat = 0.46;
      const notes = {
        G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33,
        E5: 659.25, F5: 698.46, G5: 783.99,
      };
      const totalBeats = melody.reduce((max, item) => Math.max(max, item[0] + item[2]), 0);
      this.loopSeconds = totalBeats * beat + 0.7;

      const tone = (at, duration, frequency, volume) => {
        if (!this.ctx || !this.master) return;
        const safeDuration = Math.max(0.14, duration);
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, at);
        env.gain.exponentialRampToValueAtTime(volume, at + 0.025);
        env.gain.exponentialRampToValueAtTime(0.0001, at + safeDuration);
        env.connect(this.master);

        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = frequency;
        osc.connect(env);
        osc.start(at);
        osc.stop(at + safeDuration + 0.05);

        const shimmer = this.ctx.createOscillator();
        shimmer.type = "sine";
        shimmer.frequency.value = frequency * 2;
        const shimmerGain = this.ctx.createGain();
        shimmerGain.gain.value = 0.24;
        shimmer.connect(shimmerGain);
        shimmerGain.connect(env);
        shimmer.start(at);
        shimmer.stop(at + safeDuration + 0.05);
      };

      const scheduleLoop = (start) => {
        melody.forEach(([position, note, length]) => {
          const frequency = notes[note];
          if (frequency) {
            tone(start + position * beat, length * beat * 0.94, frequency, 0.16);
          }
        });
      };

      this.nextStart = this.ctx.currentTime + 0.14;
      scheduleLoop(this.nextStart);
      this.nextStart += this.loopSeconds;
      this.timer = window.setInterval(() => {
        if (!this.ctx) return;
        while (this.nextStart < this.ctx.currentTime + 3) {
          scheduleLoop(this.nextStart);
          this.nextStart += this.loopSeconds;
        }
      }, 1400);
    }

    stop() {
      window.clearInterval(this.timer);
      this.timer = 0;
      if (this.ctx) {
        try {
          this.ctx.close();
        } catch (_) {
          /* ignore */
        }
      }
      this.ctx = null;
      this.master = null;
    }
  }

  function initMusic() {
    const audio = $("#birthdayAudio");
    const toggle = $("#musicToggle");
    const label = $(".music-toggle__label");
    if (!audio || !toggle) return;

    let playing = false;
    let mode = "mp3";
    let melody = null;
    let busy = false;

    audio.volume = 0.62;

    const setState = (on) => {
      playing = on;
      toggle.classList.toggle("is-playing", on);
      toggle.setAttribute("aria-pressed", String(on));
      toggle.setAttribute("aria-label", on ? "Pause musik latar" : "Music: putar musik latar");
      if (label) label.textContent = on ? "Pause" : "Music";
    };

    const startFallback = () => {
      if (melody) {
        setState(true);
        return true;
      }
      melody = new MelodyPlayer();
      try {
        melody.start();
        setState(true);
        return true;
      } catch (_) {
        melody = null;
        setState(false);
        return false;
      }
    };

    const toggleMusic = async () => {
      if (busy) return;
      busy = true;

      if (playing) {
        audio.pause();
        if (melody) {
          melody.stop();
          melody = null;
        }
        setState(false);
        busy = false;
        return;
      }

      if (mode === "synth") {
        startFallback();
        busy = false;
        return;
      }

      try {
        setState(true);
        await audio.play();
      } catch (_) {
        audio.pause();
        mode = "synth";
        startFallback();
      }
      busy = false;
    };

    toggle.addEventListener("click", toggleMusic);

    audio.addEventListener("error", () => {
      if (playing && mode === "mp3") {
        audio.pause();
        mode = "synth";
        startFallback();
      }
    });
  }

  /* ---------- Fireworks ---------- */
  const fireworks = {
    canvas: $("#fireworksCanvas"),
    ctx: null,
    width: 0,
    height: 0,
    rockets: [],
    sparks: [],
    running: false,
    raf: 0,
    last: 0,
    lastLaunch: 0,
    launchInterval: 900,
    resizeObserver: null,

    init() {
      if (!this.canvas) return;
      this.resize();
      window.addEventListener("resize", () => this.resize());
      if ("ResizeObserver" in window) {
        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(this.canvas);
      }
    },

    resize() {
      const fit = fitCanvas(this.canvas);
      if (!fit) return;
      this.ctx = fit.ctx;
      this.width = fit.width;
      this.height = fit.height;
    },

    start() {
      if (reducedMotion || this.running || !this.canvas) return;
      if (!this.ctx) this.resize();
      if (!this.ctx) return;
      this.running = true;
      this.last = performance.now();
      this.lastLaunch = this.last - 650;
      this.raf = requestAnimationFrame((time) => this.frame(time));
    },

    stop() {
      this.running = false;
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.rockets.length = 0;
      this.sparks.length = 0;
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
    },

    launch() {
      if (!this.ctx) return;
      const x = rand(this.width * 0.16, this.width * 0.84);
      const targetY = rand(this.height * 0.16, this.height * 0.44);
      const startY = this.height + 12;
      const gravity = 0.077;
      const speed = Math.sqrt(2 * gravity * (startY - targetY)) * 0.985;
      this.rockets.push({
        x,
        y: startY,
        vy: -speed,
        targetY,
        gravity,
        color: pick(["#ffd9ea", "#e8d5ff", "#cbe6ff", "#ffe7b0", "#ffb8d2"]),
      });
    },

    explode(x, y, color, power = 1) {
      const count = Math.round(rand(52, 82) * power);
      for (let i = 0; i < count; i++) {
        const angle = rand(0, TAU);
        const speed = rand(1.1, 5.6) * power;
        this.sparks.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0, 0.7),
          gravity: 0.032,
          friction: 0.985,
          life: 1,
          decay: rand(0.009, 0.022),
          color: Math.random() < 0.34 ? "#fff7e3" : color,
          width: rand(1, 2.2),
        });
      }
      if (this.sparks.length > 900) {
        this.sparks.splice(0, this.sparks.length - 900);
      }
    },

    burstAt(xRatio, yRatio, color) {
      if (!this.ctx) this.resize();
      if (!this.ctx) return;
      this.explode(this.width * xRatio, this.height * yRatio, color || pick(["#ffd9ea", "#e8d5ff", "#cbe6ff", "#ffe7b0"]), 1);
      if (!this.running) this.start();
    },

    frame(time) {
      if (!this.running || !this.ctx) {
        this.raf = 0;
        return;
      }
      const dt = clamp((time - this.last) / 16.667, 0.2, 2.2) || 1;
      this.last = time;

      if (time - this.lastLaunch > this.launchInterval) {
        this.lastLaunch = time;
        this.launch();
        if (Math.random() < 0.18) {
          window.setTimeout(() => this.launch(), 160);
        }
      }

      this.ctx.clearRect(0, 0, this.width, this.height);
      this.ctx.globalCompositeOperation = "lighter";

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        const previousY = r.y;
        r.vy += r.gravity * dt;
        r.y += r.vy * dt;

        this.ctx.globalAlpha = 0.9;
        this.ctx.strokeStyle = r.color;
        this.ctx.lineWidth = 1.6;
        this.ctx.beginPath();
        this.ctx.moveTo(r.x, r.y);
        this.ctx.lineTo(r.x, previousY + 9);
        this.ctx.stroke();
        this.ctx.fillStyle = "#fffaf3";
        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, 1.7, 0, TAU);
        this.ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.4) {
          this.explode(r.x, r.y, r.color);
          this.rockets.splice(i, 1);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= Math.pow(p.friction, dt);
        p.vy = p.vy * Math.pow(p.friction, dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        this.ctx.globalAlpha = Math.max(0, p.life);
        this.ctx.strokeStyle = p.color;
        this.ctx.lineWidth = p.width;
        this.ctx.beginPath();
        this.ctx.moveTo(p.px, p.py);
        this.ctx.lineTo(p.x, p.y);
        this.ctx.stroke();
      }

      this.ctx.globalAlpha = 1;
      this.ctx.globalCompositeOperation = "source-over";
      this.raf = requestAnimationFrame((nextTime) => this.frame(nextTime));
    },
  };

  /* ---------- Finale ---------- */
  let finaleVisible = false;
  let finaleWelcomed = false;

  function initFinale() {
    const finale = $("#finale");
    const celebrateBtn = $("#celebrateAgain");
    if (!finale) return;

    fireworks.init();

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            finaleVisible = entry.isIntersecting;
            if (finaleVisible && !document.hidden) {
              fireworks.start();
              if (!finaleWelcomed) {
                finaleWelcomed = true;
                window.setTimeout(() => {
                  fx.burst(window.innerWidth * 0.5, window.innerHeight * 0.62, {
                    count: 46,
                    power: 12,
                    types: ["heart", "star", "confetti"],
                  });
                }, 420);
              }
            } else {
              fireworks.stop();
            }
          });
        },
        { threshold: 0.15 }
      );
      observer.observe(finale);
    } else {
      finaleVisible = true;
      fireworks.start();
    }

    celebrateBtn?.addEventListener("click", () => {
      fx.celebrate();
      fx.hearts(window.innerWidth * 0.5, window.innerHeight * 0.6, 26);
      if (!reducedMotion) {
        fireworks.start();
        const colors = ["#ffd9ea", "#e8d5ff", "#cbe6ff", "#ffe7b0", "#ffb8d2"];
        fireworks.burstAt(0.5, 0.32, colors[0]);
        [1, 2, 3].forEach((step) => {
          window.setTimeout(() => {
            fireworks.burstAt(rand(0.2, 0.8), rand(0.18, 0.46), pick(colors));
          }, step * 220);
        });
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        fireworks.stop();
        if (!siteOpened) sky.stop();
      } else {
        if (!siteOpened) sky.start();
        if (finaleVisible) fireworks.start();
      }
    });
  }

  /* ---------- Init ---------- */
  function init() {
    fx.init();
    sky.init();
    initIntro();
    initTilt();
    initParallax();
    initCake();
    initLetter();
    initGallery();
    initMusic();
    initFinale();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
