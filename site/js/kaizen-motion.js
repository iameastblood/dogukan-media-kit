// NEON Signature Code Animations:
// 1) "Toyota -> Studio" continuous point-morphing line animation (Car silhouette glides & morphs into Cinema Camera + Waveform)
// 2) 4 Kaizen Pillar Cards (Jidoka, Poka-Yoke, Mieruka, Yokoten) blurred-at-rest -> crisp live hover canvas backdrops

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function themeColors() {
  const light = document.documentElement.dataset.theme === "light";
  return {
    ember: light ? "#DF4422" : "#FF5A36",
    ice: light ? "#0A78B8" : "#5CC8FF",
    mint: light ? "#128A5A" : "#38D996",
    line: light ? "rgba(17, 19, 24, 0.22)" : "rgba(245, 246, 248, 0.22)",
    bright: light ? "rgba(17, 19, 24, 0.82)" : "rgba(245, 246, 248, 0.86)",
    soft: light ? "rgba(17, 19, 24, 0.38)" : "rgba(195, 201, 214, 0.38)"
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// 16 normalized control points for sleek car silhouette vs cinema studio camera body
const CAR_PTS = [
  [-36, 10], [-36, 2], [-30, -1], [-21, -2], [-13, -12], [6, -12], [17, -2], [31, 0],
  [36, 4], [36, 10], [26, 10], [22, 10], [10, 10], [-10, 10], [-22, 10], [-36, 10]
];

const CAMERA_PTS = [
  [-28, 12], [-28, -12], [-18, -12], [-14, -18], [4, -18], [8, -12], [18, -12], [18, -6],
  [34, -13], [34, 13], [18, 6], [18, 12], [6, 12], [-8, 12], [-18, 12], [-28, 12]
];

function setupToyotaMorph(container) {
  if (!container || container.dataset.morphBound) return;
  container.dataset.morphBound = "true";

  const canvas = document.createElement("canvas");
  canvas.className = "toyota-morph-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const labels = document.createElement("div");
  labels.className = "toyota-morph-labels";
  const lblLeft = document.createElement("span");
  lblLeft.textContent = "TOYOTA LINE";
  const lblRight = document.createElement("span");
  lblRight.textContent = "AI STUDIO";
  labels.append(lblLeft, lblRight);
  container.replaceChildren(canvas, labels);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 360;
  let h = 74;
  let progress = 0; // 0 = car at left, 1 = studio camera at right
  let direction = 1;
  let active = false;
  let lastTs = 0;

  function resize() {
    const rect = container.getBoundingClientRect();
    w = Math.max(240, rect.width || 360);
    h = Math.max(68, rect.height || 74);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  function draw(now) {
    const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
    lastTs = now;

    if (active && !reducedMotion.matches) {
      progress += dt * 0.38 * direction;
      if (progress >= 1.35) {
        progress = 1.35;
        direction = -1;
      } else if (progress <= -0.35) {
        progress = -0.35;
        direction = 1;
      }
    }

    const clamped = Math.max(0, Math.min(1, progress));
    const eased = easeInOutCubic(clamped);
    const morph = easeInOutCubic(Math.max(0, Math.min(1, (clamped - 0.32) / 0.48)));
    const c = themeColors();

    lblLeft.classList.toggle("is-active", morph < 0.5);
    lblRight.classList.toggle("is-active", morph >= 0.5);

    ctx.clearRect(0, 0, w, h);

    // Assembly track rail
    const trackY = h * 0.62;
    ctx.strokeStyle = c.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, trackY);
    ctx.lineTo(w - 18, trackY);
    ctx.stroke();

    // Animated tick marks along assembly track
    const tickOffset = ((now * 0.025) % 24);
    ctx.fillStyle = c.line;
    for (let x = 22 + tickOffset; x < w - 22; x += 24) {
      ctx.fillRect(x, trackY - 2, 1, 4);
    }

    // Active ember progress trace
    const objX = lerp(58, w - 74, eased);
    const objY = h * 0.44;
    const grad = ctx.createLinearGradient(18, trackY, objX, trackY);
    grad.addColorStop(0, "rgba(255, 90, 54, 0.06)");
    grad.addColorStop(1, c.ember);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, trackY);
    ctx.lineTo(objX, trackY);
    ctx.stroke();

    // Morphed silhouette (Car -> Cinema Studio Camera)
    ctx.save();
    ctx.translate(objX, objY);
    ctx.strokeStyle = morph > 0.5 ? c.ember : c.bright;
    ctx.fillStyle = morph > 0.5 ? "rgba(255, 90, 54, 0.24)" : "rgba(245, 246, 248, 0.14)";
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < CAR_PTS.length; i++) {
      const px = lerp(CAR_PTS[i][0], CAMERA_PTS[i][0], morph);
      const py = lerp(CAR_PTS[i][1], CAMERA_PTS[i][1], morph);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wheels fade out into camera lens / studio reels
    const wheelAlpha = Math.max(0, 1 - morph * 1.4);
    if (wheelAlpha > 0.02) {
      ctx.strokeStyle = c.ember;
      ctx.globalAlpha = wheelAlpha;
      for (const wx of [-19, 19]) {
        ctx.beginPath();
        ctx.arc(wx, 10, 5.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Studio REC dot + audio waveform appear as morph completes
    const studioAlpha = Math.max(0, (morph - 0.35) / 0.65);
    if (studioAlpha > 0.02) {
      ctx.globalAlpha = studioAlpha;
      // Camera lens aperture ring
      ctx.strokeStyle = c.ice;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-6, 0, 5.5, 0, Math.PI * 2);
      ctx.stroke();

      // Blinking REC indicator
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);
      ctx.fillStyle = c.ember;
      ctx.beginPath();
      ctx.arc(-20, -6, 2.3 + pulse * 0.6, 0, Math.PI * 2);
      ctx.fill();

      // Live studio waveform trailing behind camera
      ctx.strokeStyle = c.ember;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i < 18; i++) {
        const wx = -38 - i * 4.5;
        const amp = Math.sin(now * 0.009 + i * 0.85) * (6 * (1 - i / 20));
        if (i === 0) ctx.moveTo(wx, amp);
        else ctx.lineTo(wx, amp);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    if (active && !reducedMotion.matches) requestAnimationFrame(draw);
  }

  // Trigger on scroll into view + replay smoothly on click/hover
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !active) {
        active = true;
        progress = 0;
        direction = 1;
        lastTs = 0;
        requestAnimationFrame(draw);
      } else if (!entry.isIntersecting && active) {
        active = false;
      }
    }
  }, { threshold: 0.2 });
  io.observe(container);

  container.addEventListener("mouseenter", () => {
    if (reducedMotion.matches) return;
    if (!active) {
      active = true;
      lastTs = 0;
      requestAnimationFrame(draw);
    }
    direction = 1;
    if (progress > 0.85) progress = 0;
  });

  // Render static initial preview frame immediately
  progress = reducedMotion.matches ? 1 : 0.15;
  draw(performance.now());
}

function setupKaizenCard(card, kind) {
  if (!card || card.dataset.kaizenBound) return;
  card.dataset.kaizenBound = "true";
  card.classList.add("kaizen-card");

  const canvas = document.createElement("canvas");
  canvas.className = "kaizen-bg-canvas";
  canvas.setAttribute("aria-hidden", "true");
  card.prepend(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 260;
  let h = 200;
  let hovered = false;
  let visible = false;
  let phase = Math.random() * 10;
  let lastTs = 0;

  function resize() {
    const rect = card.getBoundingClientRect();
    w = Math.max(160, rect.width || 260);
    h = Math.max(140, rect.height || 200);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  function render(now) {
    const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
    lastTs = now;
    const speed = hovered ? 1.55 : 0.35;
    if (!reducedMotion.matches) phase += dt * speed;

    const c = themeColors();
    ctx.clearRect(0, 0, w, h);

    if (kind === "jidoka") {
      // Conveyor nodes; defect stops at center gate, turns mint after fix, resumes
      const cy = h * 0.72;
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16, cy);
      ctx.lineTo(w - 16, cy);
      ctx.stroke();

      // Inspection gate
      const gx = w * 0.62;
      ctx.strokeStyle = c.ember;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(gx, cy - 34);
      ctx.lineTo(gx, cy + 18);
      ctx.stroke();
      ctx.setLineDash([]);

      const cycle = phase % 4.2;
      const stopped = cycle > 1.35 && cycle < 2.45;
      const fixed = cycle >= 2.15;
      const offset = stopped ? 1.35 : (cycle >= 2.45 ? cycle - 1.1 : cycle);

      for (let i = -1; i <= 3; i++) {
        const x = ((offset * 68 + i * 74) % (w + 60)) - 20;
        const isTarget = i === 1;
        ctx.fillStyle = isTarget ? (fixed ? c.mint : c.ember) : c.soft;
        ctx.beginPath();
        ctx.arc(x, cy, isTarget ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        if (isTarget && stopped) {
          ctx.strokeStyle = fixed ? c.mint : c.ember;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(x, cy, 11 + Math.sin(phase * 10) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (kind === "poka-yoke") {
      // Precision error-proofing gate: triangular defect deflected, circular valid part passes cleanly
      const cy = h * 0.68;
      const gx = w * 0.58;
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, 24);
      ctx.lineTo(gx, cy - 15);
      ctx.moveTo(gx, cy + 15);
      ctx.lineTo(gx, h - 18);
      ctx.stroke();

      // Glowing precision slot
      ctx.strokeStyle = c.mint;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, cy - 13);
      ctx.lineTo(gx, cy + 13);
      ctx.stroke();

      const t = (phase * 0.55) % 2;
      const validPass = t < 1;
      const u = t % 1;
      if (validPass) {
        const px = lerp(20, w - 20, u);
        ctx.fillStyle = c.mint;
        ctx.beginPath();
        ctx.arc(px, cy, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const hit = Math.min(1, u / 0.52);
        const bounce = Math.max(0, (u - 0.52) / 0.48);
        const px = lerp(20, gx - 10, hit) - bounce * 34;
        const py = cy - bounce * 36;
        ctx.strokeStyle = c.ember;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px, py - 6);
        ctx.lineTo(px + 6, py + 5);
        ctx.lineTo(px - 6, py + 5);
        ctx.closePath();
        ctx.stroke();
      }
    } else if (kind === "mieruka") {
      // Live telemetry oscilloscope + visual status grid
      const baseY = h * 0.72;
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1;
      for (let gy = 30; gy < h - 14; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(14, gy);
        ctx.lineTo(w - 14, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = c.ice;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 14; x <= w - 14; x += 5) {
        const norm = (x - 14) / Math.max(1, w - 28);
        const y = baseY - Math.sin(norm * 10 + phase * 2.6) * 14 - Math.cos(norm * 22 - phase * 1.8) * 6;
        if (x === 14) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Scanning telemetry dot
      const sx = 14 + ((phase * 48) % Math.max(40, w - 28));
      const snorm = (sx - 14) / Math.max(1, w - 28);
      const sy = baseY - Math.sin(snorm * 10 + phase * 2.6) * 14 - Math.cos(snorm * 22 - phase * 1.8) * 6;
      ctx.fillStyle = c.ember;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "yokoten") {
      // One origin node broadcasting synchronized ripples to 4 parallel channels (DE/EN/ES/TR)
      const ox = w * 0.24;
      const oy = h * 0.68;
      const targets = [
        [w * 0.82, h * 0.28],
        [w * 0.86, h * 0.50],
        [w * 0.84, h * 0.72],
        [w * 0.78, h * 0.88]
      ];
      const u = (phase * 0.55) % 1;

      for (const [tx, ty] of targets) {
        ctx.strokeStyle = c.line;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.quadraticCurveTo(w * 0.52, oy, tx, ty);
        ctx.stroke();

        // Traveling signal pulse
        const px = (1 - u) * (1 - u) * ox + 2 * (1 - u) * u * (w * 0.52) + u * u * tx;
        const py = (1 - u) * (1 - u) * oy + 2 * (1 - u) * u * oy + u * u * ty;
        ctx.fillStyle = c.ember;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = c.ice;
        ctx.beginPath();
        ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = c.ember;
      ctx.beginPath();
      ctx.arc(ox, oy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (visible && !reducedMotion.matches) requestAnimationFrame(render);
  }

  card.addEventListener("mouseenter", () => { hovered = true; });
  card.addEventListener("mouseleave", () => { hovered = false; });
  card.addEventListener("focusin", () => { hovered = true; });
  card.addEventListener("focusout", () => { hovered = false; });

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !visible) {
        visible = true;
        lastTs = 0;
        requestAnimationFrame(render);
      } else if (!entry.isIntersecting) {
        visible = false;
      }
    }
  }, { threshold: 0.1 });
  io.observe(card);

  // Paint initial frame immediately
  render(performance.now());
}

export function initKaizenMotion() {
  const morphEl = document.querySelector("[data-toyota-morph]");
  if (morphEl) setupToyotaMorph(morphEl);

  const pillars = document.querySelectorAll("[data-kaizen-kind]");
  pillars.forEach((card) => setupKaizenCard(card, card.dataset.kaizenKind));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initKaizenMotion, { once: true });
} else {
  initKaizenMotion();
}
