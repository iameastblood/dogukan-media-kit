// Project X: Real-Time 60 FPS Gravitational Lensing & Accretion Black Hole (NEON Signature)
const canvas = document.getElementById("horizon");
const ctx = canvas?.getContext("2d", { alpha: false });
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (canvas && ctx) {
  let width = 0;
  let height = 0;
  let dpr = 1;
  let cx = 0;
  let cy = 0;
  let bhRadius = 70;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  const STAR_COUNT = 240;
  const STREAM_COUNT = 320;
  const stars = [];
  const streams = [];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function spawnStar(initial = false) {
    const maxR = Math.hypot(width, height) * 0.65;
    const minR = bhRadius * 1.45;
    const angle = rand(0, Math.PI * 2);
    const radius = initial ? rand(minR, maxR) : rand(maxR * 0.72, maxR * 1.05);
    return {
      angle,
      radius,
      baseSpeed: rand(0.0022, 0.0068),
      inward: rand(0.18, 0.68),
      size: rand(0.6, 2.0),
      hue: Math.random() < 0.28 ? "ember" : Math.random() < 0.52 ? "warm" : "cool",
      alpha: rand(0.35, 0.95)
    };
  }

  function spawnStream() {
    const band = rand(1.18, 3.6);
    return {
      angle: rand(0, Math.PI * 2),
      band,
      speed: rand(0.006, 0.019) / Math.pow(band, 0.75),
      inward: rand(0.0005, 0.0022),
      size: rand(0.8, 2.2),
      tilt: rand(-0.08, 0.08),
      hot: band < 1.75
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = width * 0.5;
    cy = height * 0.5;
    bhRadius = Math.max(54, Math.min(width, height) * 0.115);

    stars.length = 0;
    streams.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) stars.push(spawnStar(true));
    for (let i = 0; i < STREAM_COUNT; i++) streams.push(spawnStream());
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => {
    pointerX = ((e.clientX / Math.max(1, width)) - 0.5) * 28;
    pointerY = ((e.clientY / Math.max(1, height)) - 0.5) * 22;
  }, { passive: true });
  window.addEventListener("pointerleave", () => {
    pointerX = 0;
    pointerY = 0;
  });

  resize();

  function drawFrame(time) {
    const t = time * 0.001;
    smoothX += (pointerX - smoothX) * 0.05;
    smoothY += (pointerY - smoothY) * 0.05;
    const ox = cx + smoothX;
    const oy = cy + smoothY;

    // Deep space background with subtle trail persistence
    ctx.fillStyle = reducedMotion.matches ? "#040508" : "rgba(4, 5, 8, 0.24)";
    ctx.fillRect(0, 0, width, height);

    // Outer gravitational glow halo
    const outerGlow = ctx.createRadialGradient(ox, oy, bhRadius * 0.85, ox, oy, bhRadius * 4.6);
    outerGlow.addColorStop(0, "rgba(255, 90, 54, 0.30)");
    outerGlow.addColorStop(0.24, "rgba(255, 138, 68, 0.14)");
    outerGlow.addColorStop(0.55, "rgba(92, 160, 255, 0.04)");
    outerGlow.addColorStop(1, "rgba(4, 5, 8, 0)");
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(ox, oy, bhRadius * 4.6, 0, Math.PI * 2);
    ctx.fill();

    // Starfield spiralling inward into event horizon
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const pull = Math.pow(bhRadius / Math.max(bhRadius * 0.9, s.radius), 1.35);
      const prevAngle = s.angle;
      const prevRadius = s.radius;

      if (!reducedMotion.matches) {
        s.angle += s.baseSpeed + pull * 0.045;
        s.radius -= s.inward + pull * 2.8;
      }

      if (s.radius <= bhRadius * 1.02) {
        stars[i] = spawnStar(false);
        continue;
      }

      const x1 = ox + Math.cos(prevAngle) * prevRadius;
      const y1 = oy + Math.sin(prevAngle) * prevRadius;
      const x2 = ox + Math.cos(s.angle) * s.radius;
      const y2 = oy + Math.sin(s.angle) * s.radius;

      const heat = Math.min(1, pull * 1.6);
      let color;
      if (heat > 0.45 || s.hue === "ember") {
        color = `rgba(255, ${Math.round(145 - heat * 55)}, ${Math.round(92 - heat * 45)}, ${Math.min(1, s.alpha + heat * 0.4)})`;
      } else if (s.hue === "warm") {
        color = `rgba(255, 224, 190, ${s.alpha})`;
      } else {
        color = `rgba(195, 220, 255, ${s.alpha * 0.88})`;
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = s.size * (1 + heat * 0.85);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Tilted relativistic accretion disk (back half)
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(-0.24 + smoothX * 0.0018);

    // Lensed photon arch behind black hole
    const archGrad = ctx.createRadialGradient(0, 0, bhRadius * 0.98, 0, 0, bhRadius * 1.75);
    archGrad.addColorStop(0, "rgba(255, 232, 200, 0.72)");
    archGrad.addColorStop(0.28, "rgba(255, 90, 54, 0.46)");
    archGrad.addColorStop(0.68, "rgba(255, 90, 54, 0.08)");
    archGrad.addColorStop(1, "rgba(4, 5, 8, 0)");
    ctx.fillStyle = archGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bhRadius * 1.75, 0, Math.PI * 2);
    ctx.fill();

    // Accretion particles swirling around the tilted orbital plane
    for (let i = 0; i < streams.length; i++) {
      const p = streams[i];
      if (!reducedMotion.matches) {
        p.angle += p.speed;
        p.band -= p.inward;
        if (p.band <= 1.06) {
          p.band = rand(2.5, 3.6);
          p.angle = rand(0, Math.PI * 2);
        }
      }
      const rx = bhRadius * p.band * 1.48;
      const ry = bhRadius * (0.28 + p.tilt) * (p.band * 0.65);
      const px = Math.cos(p.angle) * rx;
      const py = Math.sin(p.angle) * ry;
      const depth = Math.sin(p.angle); // > 0 in front, < 0 behind
      if (depth < 0 && Math.hypot(px, py) < bhRadius * 0.98) continue;

      const glow = Math.max(0.15, (1 - (p.band - 1.06) / 2.6));
      const doppler = 0.65 + 0.35 * Math.cos(p.angle + 0.4);
      ctx.fillStyle = p.hot
        ? `rgba(255, ${Math.round(180 + glow * 65)}, ${Math.round(130 + glow * 90)}, ${glow * doppler})`
        : `rgba(255, ${Math.round(92 + glow * 55)}, ${Math.round(54 + glow * 30)}, ${glow * 0.85 * doppler})`;
      ctx.beginPath();
      ctx.ellipse(px, py, p.size * (1.8 + glow * 1.4), p.size * 0.72, p.angle * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Event horizon pure void core
    const voidGrad = ctx.createRadialGradient(0, 0, bhRadius * 0.68, 0, 0, bhRadius * 1.04);
    voidGrad.addColorStop(0, "#000000");
    voidGrad.addColorStop(0.86, "#030306");
    voidGrad.addColorStop(1, "rgba(255, 110, 64, 0.25)");
    ctx.fillStyle = voidGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bhRadius * 1.01, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous photon ring
    ctx.strokeStyle = `rgba(255, 226, 194, ${0.58 + Math.sin(t * 2.2) * 0.12})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, bhRadius * 1.02, 0, Math.PI * 2);
    ctx.stroke();

    // Front bright accretion band crossing cleanly beneath/across the horizon rim
    const diskGrad = ctx.createLinearGradient(-bhRadius * 3.1, 0, bhRadius * 3.1, 0);
    diskGrad.addColorStop(0, "rgba(255, 90, 54, 0)");
    diskGrad.addColorStop(0.24, "rgba(255, 90, 54, 0.34)");
    diskGrad.addColorStop(0.5, "rgba(255, 224, 185, 0.62)");
    diskGrad.addColorStop(0.76, "rgba(255, 90, 54, 0.30)");
    diskGrad.addColorStop(1, "rgba(255, 90, 54, 0)");
    ctx.strokeStyle = diskGrad;
    ctx.lineWidth = Math.max(2.4, bhRadius * 0.065);
    ctx.beginPath();
    ctx.ellipse(0, 0, bhRadius * 2.75, bhRadius * 0.42, 0, 0.08, Math.PI - 0.08);
    ctx.stroke();

    ctx.restore();

    if (!reducedMotion.matches) requestAnimationFrame(drawFrame);
  }

  // Initial solid fill before first frame
  ctx.fillStyle = "#040508";
  ctx.fillRect(0, 0, width, height);
  requestAnimationFrame(drawFrame);
}
