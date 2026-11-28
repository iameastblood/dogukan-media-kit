// Adapted from DablewCodes/interstellar-gargantua (MIT License) - Copyright (c) 2026 Wajahat Ali (Dablew Codes)
/*
MIT License

Copyright (c) 2026 Wajahat Ali (Dablew Codes)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import * as K from './gargantua/kerr.js';
import { blackbodyLUT, LUT_SIZE } from './gargantua/colour.js';
import { VERTEX, geodesicSource, REFINE_MASK, RING_MASK, NOISE, shadeSource, BLOOM_DOWN, BLOOM_UP, COMPOSITE, TAA } from './gargantua/shader.js';

const LOOK = {
  exposure: 1.1, bloom: 0.32, vignette: 0.45, grain: 0.018, milkyWay: 0.16, stars: 1.0, disk: 3.0,
  diskTemp: [6400, 7400], dust: 0.95, haze: 0.05, hazeTint: [1, 0.8, 0.6], falloff: 2.3, densPow: 1, saturation: 1.15, shiftCap: 4,
};

let canvas = document.getElementById('horizon');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const SPIN = 0.6;
const DISK_OUT = 26;
const degrees = Math.PI / 180;
const home = { r: 46, theta: 83.5 * degrees, phi: 0 };
let { r, theta, phi } = home;
let targetR = r, targetTheta = theta, targetPhi = phi;
let mode = '2d', fullReady = false;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const norm = (v) => { const length = Math.hypot(...v); return v.map(x => x / length); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function reset() {
  targetR = home.r;
  targetTheta = home.theta;
  targetPhi = home.phi;
}

window.__projectX = {
  get mode() { return mode; },
  get ready() { return fullReady; },
  get orbit() { return { r, theta, phi }; },
  reset,
};

function zoom(factor) {
  targetR = clamp(targetR * factor, 22, 115);
}

function attachInput(surface) {
  const pointers = new Map();
  const distance = () => {
    const [a, b] = pointers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const interact = () => document.body.classList.add('is-interacted');

  surface.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointers.size === 2) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    surface.setPointerCapture(event.pointerId);
    surface.classList.toggle('is-dragging', true);
  });
  surface.addEventListener('pointermove', (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const before = pointers.size === 2 ? distance() : 0;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) {
      const after = distance();
      if (before > 0 && after > 0) zoom(before / after);
    } else {
      const sensitivity = 2.15 / Math.max(280, Math.min(surface.clientWidth, surface.clientHeight));
      targetPhi -= (event.clientX - previous.x) * sensitivity;
      targetTheta = clamp(targetTheta + (event.clientY - previous.y) * sensitivity, 48 * degrees, 132 * degrees);
    }
    interact();
  });
  function release(event) {
    pointers.delete(event.pointerId);
    surface.classList.toggle('is-dragging', pointers.size > 0);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) surface.addEventListener(type, release);
  surface.addEventListener('wheel', (event) => {
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientHeight : 1);
    zoom(Math.exp(clamp(pixels * 0.0013, -1.4, 1.4)));
    interact();
  }, { passive: false });
  surface.addEventListener('dblclick', reset);
}

function cameraFrame() {
  const pos = ksOf(r, theta, phi);
  const fwd = localRadial(pos).map(x => -x);
  const right = norm(cross(fwd, [0, 0, 1]));
  const up = cross(right, fwd);
  const tetrad = K.cameraTetrad(pos, [0, 0, 0], right, up, fwd, SPIN);
  const metric = K.metricAt(...pos, SPIN);
  const low = Object.fromEntries(['e0', 'right', 'up', 'fwd'].map(axis => [axis, K.lower(metric, tetrad[axis])]));
  return { pos, low };
}

function viewport(w, h) {
  const aspect = w / h;
  const tanY = Math.max(Math.tan(22.5 * degrees), 0.31 / aspect);
  return [tanY * aspect, tanY];
}

function ksOf(r, th, ph) {
  const a = SPIN, phK = ph + K.twist(r, a), st = Math.sin(th);
  return [st * (r * Math.cos(phK) - a * Math.sin(phK)), st * (r * Math.sin(phK) + a * Math.cos(phK)), r * Math.cos(th)];
}
function localRadial(pos) {
  const a = SPIN, r = K.radius(pos[0], pos[1], pos[2], a), c = pos[2] / r, sn = Math.sqrt(Math.max(0, 1 - c * c));
  const phi = Math.atan2(pos[1], pos[0]) - Math.atan2(a, r) - K.twist(r, a);
  return [sn * Math.cos(phi), sn * Math.sin(phi), c];
}

function createGargantua() {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('Float WebGL2 unavailable');
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(renderer));
  const phone = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  const lite = software || phone;
  const QUALITY = software ? { full: 0.45, lowMax: 0.3, dpr: 1 }
    : { full: 1, lowMax: lite ? 0.34 : 0.52, dpr: lite ? 1 : 1.5 };

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  function program(fsSrc) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    const fragment = compile(gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(p, fragment);
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  }
  const P = {
    geo: program(geodesicSource(K.STEP)), geoRing: program(geodesicSource(K.STEP, 1)), geoBundle: program(geodesicSource(K.STEP, 2)), mask: program(REFINE_MASK), ringMask: program(RING_MASK), noise: program(NOISE), sky: lite ? null : program(shadeSource(1)), disk: lite ? null : program(shadeSource(2)),
    down: program(BLOOM_DOWN), up: program(BLOOM_UP), comp: program(COMPOSITE), taa: program(TAA),
  };

  // Lite shading saves texture reads on software renderers and touch-only devices.
  const shade = lite ? { sky: program(shadeSource(1, true)), disk: program(shadeSource(2, true)) } : P;
  gl.deleteShader(vs);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function texture(w, h, internal, format, type, { filter = gl.LINEAR, wrapS = gl.CLAMP_TO_EDGE, wrapT = gl.CLAMP_TO_EDGE, data = null } = {}) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
    return t;
  }
  function framebuffer(texs, stencil = null) {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    texs.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
    if (stencil) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, stencil);
    gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer incomplete');
    return f;
  }
  function bindTex(unit, tex, prog, name) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(prog.u[name], unit);
  }
  const draw = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  // ---------- static textures ----------
  // Disk noise: tileable, made once on the GPU, mipmapped (+ anisotropic filtering: the texture is stretched along orbits;
  // 4× looks the same as 16× here and halves the per-frame disk colouring on integrated GPUs, measured 20 → 9 ms)
  const NOISE_SIZE = 1024;
  const noiseTex = texture(NOISE_SIZE, NOISE_SIZE, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { filter: gl.LINEAR_MIPMAP_LINEAR, wrapS: gl.REPEAT, wrapT: gl.REPEAT });
  {
    const f = framebuffer([noiseTex]);
    gl.viewport(0, 0, NOISE_SIZE, NOISE_SIZE);
    gl.useProgram(P.noise.p);
    gl.uniform1f(P.noise.u.uSize, NOISE_SIZE);
    draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  const lutTex = texture(LUT_SIZE, 1, gl.RGBA16F, gl.RGBA, gl.FLOAT, { data: blackbodyLUT() });

  // Milky Way: NASA SVS Deep Star Maps 2020 (Gaia DR2), galactic equirectangular; black until it loads
  let mwTex = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { data: new Uint8Array([0, 0, 0, 255]) });
  let mwVersion = 0; // bumps when the image arrives, so the cached sky colour is redone
  const img = new Image();
  img.onload = () => {
    const t = texture(img.width, img.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { filter: gl.LINEAR_MIPMAP_LINEAR, wrapS: gl.REPEAT });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.deleteTexture(mwTex);
    mwTex = t;
    mwVersion++;
  };
  img.src = '/assets/project-x-sky.webp';

  // World → galactic frame: the galactic centre sits just behind and above the hole from the starting view, so its
  // bright bulge is lensed around the shadow; the band crosses the sky at a tilt.
  const galaxy = (() => {
    const C = norm([-1, 0.18, 0.28]);
    const tilt = 32 * Math.PI / 180;
    let N = norm(cross(cross(C, [0, 0, 1]), C));                 // world "up", made perpendicular to C
    const Y0 = cross(N, C);
    N = norm(N.map((x, i) => x * Math.cos(tilt) + Y0[i] * Math.sin(tilt)));
    const Y = cross(N, C);
    return new Float32Array([C[0], Y[0], N[0], C[1], Y[1], N[1], C[2], Y[2], N[2]]); // rows C, Y, N (column-major)
  })();

  // ---------- size-dependent buffers ----------
  let out = null; // { w, h, hdr, hdrFbo, full, low, mips }
  function cacheSet(w, h, withStencil = false) {
    const hits = texture(w, h, gl.RGBA32F, gl.RGBA, gl.FLOAT, { filter: gl.NEAREST });
    const sky = texture(w, h, gl.RGBA32F, gl.RGBA, gl.FLOAT, { filter: gl.NEAREST });
    const ring = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { filter: gl.NEAREST });
    let stencil = null;
    if (withStencil) {
      stencil = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, stencil);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, w, h);
    }
    const stencilFbo = stencil ? framebuffer([], stencil) : null; // stencil only: the ring mask reads ring
    return { w, h, hits, sky, ring, stencil, stencilFbo, fbo: framebuffer([hits, sky, ring], stencil), used: [w, h] };
  }
  function freeCache(c) {
    [c.hits, c.sky, c.ring].forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(c.fbo);
    if (c.stencil) { gl.deleteRenderbuffer(c.stencil); gl.deleteFramebuffer(c.stencilFbo); }
  }
  function buildBuffers(w, h) {
    if (out) {
      freeCache(out.full); freeCache(out.low);
      freeCache(out.ref);
      [out.hdr, out.prev, out.skyCol, ...out.hist].forEach((t) => gl.deleteTexture(t));
      [out.hdrFbo, out.prevFbo, out.skyFbo, ...out.histFbo].forEach((f) => gl.deleteFramebuffer(f));
      out.mips.forEach((m) => { gl.deleteTexture(m.tex); gl.deleteFramebuffer(m.fbo); });
    }
    const hdr = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    const mips = [];
    let mw = w, mh = h;
    while (mips.length < 7 && mw > 16 && mh > 16) {
      mw = Math.max(1, mw >> 1); mh = Math.max(1, mh >> 1);
      const tex = texture(mw, mh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
      mips.push({ w: mw, h: mh, tex, fbo: framebuffer([tex]) });
    }
    const prev = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);   // last frame before a cache switch (cross-fade)
    const hist = [0, 1].map(() => texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT));
    const skyCol = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT); // cached sky colour (linear: upscaled while moving)
    out = {
      w, h, hdr, hdrFbo: framebuffer([hdr]), mips,
      prev, prevFbo: framebuffer([prev]), skyCol, skyFbo: framebuffer([skyCol]),
      hist, histFbo: hist.map((t) => framebuffer([t])), histIdx: 0, histValid: false, // TAA history (ping-pong)
      show: hdr, showFbo: null,                                                       // what post-processing reads
      ref: cacheSet(w, h, true), // edge refinement: edges + photon ring re-traced at screen resolution (+ stencil mask)
      full: cacheSet(Math.max(1, Math.round(w * QUALITY.full)), Math.max(1, Math.round(h * QUALITY.full))),
      low: cacheSet(Math.max(1, Math.round(w * QUALITY.lowMax)), Math.max(1, Math.round(h * QUALITY.lowMax))),
    };
  }

  function traceInto(cache, w, h, rowFrom, rowTo, cam, tanX, tanY, jit = [0, 0]) {
    const g = P.geo;
    traceJit = jit; cache.jit = jit;
    gl.bindFramebuffer(gl.FRAMEBUFFER, cache.fbo);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, rowFrom, w, rowTo - rowFrom);
    gl.useProgram(g.p);
    geoUniforms(g, w, h, cam, tanX, tanY, 0);
    draw();
    traceJit = [0, 0];
    gl.disable(gl.SCISSOR_TEST);
    cache.used = [w, h];
  }

  // Refine discontinuities using stencil value 1, then supersample ring pixels marked 2.
  function traceRefine(cache, cam, tanX, tanY, subN, strips = 1, scale = 1, from = 0, to = strips, prepare = true) {
    const rw = Math.max(1, Math.round(out.w * scale)), rh = Math.max(1, Math.round(out.h * scale));
    out.refScale = rw / out.w;
    gl.bindFramebuffer(gl.FRAMEBUFFER, out.ref.fbo);
    gl.viewport(0, 0, rw, rh);
    if (prepare) {
      gl.clearColor(0, 0, 0, 0); gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.STENCIL_TEST);
      const m = P.mask;
      gl.useProgram(m.p);
      gl.colorMask(false, false, false, false);
      gl.stencilFunc(gl.ALWAYS, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      bindTex(0, cache.ring, m, 'uCacheRing');
      bindTex(1, cache.hits, m, 'uCacheHits');
      bindTex(2, cache.sky, m, 'uCacheSky');
      gl.uniform2f(m.u.uCacheSize, ...cache.used);
      gl.uniform2f(m.u.uRes, rw, rh);
      draw();
      gl.colorMask(true, true, true, true);
    }
    gl.enable(gl.STENCIL_TEST);
    if (strips > 1) gl.enable(gl.SCISSOR_TEST);
    for (let k = from; k < to; k++) {
      const y0 = Math.floor(rh * k / strips), y1 = Math.floor(rh * (k + 1) / strips);
      if (strips > 1) gl.scissor(0, y0, rw, y1 - y0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.ref.fbo);
      gl.stencilFunc(gl.EQUAL, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      const g = P.geoRing;
      gl.useProgram(g.p);
      geoUniforms(g, rw, rh, cam, tanX, tanY, 0);
      draw();
      if (subN > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, out.ref.stencilFbo);
        const rm = P.ringMask;
        gl.useProgram(rm.p);
        gl.stencilFunc(gl.ALWAYS, 2, 0xff);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        bindTex(0, out.ref.ring, rm, 'uRefRing');
        draw();
        gl.bindFramebuffer(gl.FRAMEBUFFER, out.ref.fbo);
        gl.drawBuffers([gl.NONE, gl.NONE, gl.COLOR_ATTACHMENT2]); // the bundle only writes the ring target
        gl.stencilFunc(gl.EQUAL, 2, 0xff);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        const b = P.geoBundle;
        gl.useProgram(b.p);
        geoUniforms(b, rw, rh, cam, tanX, tanY, subN);
        draw();
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
      }
      if (strips > 1) gl.flush();
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.STENCIL_TEST);
  }

  function geoUniforms(g, w, h, cam, tanX, tanY, subN) {
    const a = SPIN;
    gl.uniform2f(g.u.uRes, w, h);
    const jx = traceJit[0] / w, jy = traceJit[1] / h;
    gl.uniform4f(g.u.uRect, jx, jy, 1 + jx, 1 + jy);
    gl.uniform1f(g.u.uSpin, a);
    gl.uniform1f(g.u.uRH, K.outerHorizon(a));
    gl.uniform1f(g.u.uRM, K.innerHorizon(a));
    gl.uniform1f(g.u.uRin, K.isco(a));
    gl.uniform1f(g.u.uRout, DISK_OUT);
    gl.uniform1f(g.u.uRFar, Math.max(600, r * 1.05));
    gl.uniform1f(g.u.uRCheck, K.captureRadius(a));
    gl.uniform1i(g.u.uBudget, Math.min(K.stepBudget(a), budgetCap));
    gl.uniform3f(g.u.uCam, ...cam.pos);
    gl.uniform4f(g.u.uE0, ...cam.low.e0); gl.uniform4f(g.u.uER, ...cam.low.right);
    gl.uniform4f(g.u.uEU, ...cam.low.up); gl.uniform4f(g.u.uEF, ...cam.low.fwd);
    gl.uniform2f(g.u.uTan, tanX, tanY);
    // Photon-ring pixels: light that wound around the hole. The angle a ray sweeps around the hole grows by ~1 rad per
    // e-fold closer to the critical ray (the photon sphere's instability), measured with kerr.js at a = 0 and 0.999,
    // 12 and 30 M. A pixel spans Δb ≈ r · (pixel angle), so threshold = 3.0 − ln Δb_pixel flags the pixels within
    // ~2-3 px of the ring. Bigger pixels (far away, moving, light mode) lower it, so the ring is never missed. (The
    // first test, time spent inside a fixed band around the photon orbits, flagged over half the screen at a = 0.999,
    // whose band reaches out to 5 M: the refinement then took 1.7 s per draw and Windows reset the GPU.)
    const dbPixel = r * (2 * tanY / h);
    gl.uniform1i(g.u.uSubN, subN);
    if (g.u.uBundle) gl.uniform1i(g.u.uBundle, 1);
    gl.uniform1f(g.u.uRingSweep, Math.max(1.6 * Math.PI, 3.0 - Math.log(dbPixel)));
  }

  // skyPass: recolour the (static) sky into out.skyCol: only when the cache shown changed or the Milky Way image loaded
  // skyScale: the sky pass runs at half resolution while moving (it is redone on every moving frame), full when still
  function shadeAndPost(cache, now, tanY, skyPass, fade, skyScale) {
    const passes = skyPass ? [1, 2] : [2];
    for (const pass of passes) {
      const s = pass === 1 ? shade.sky : shade.disk;
      gl.useProgram(s.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pass === 1 ? out.skyFbo : out.hdrFbo);
      const ow = pass === 1 ? Math.round(out.w * skyScale) : out.w, oh = pass === 1 ? Math.round(out.h * skyScale) : out.h;
      if (pass === 1) out.skySize = [ow, oh];
      gl.viewport(0, 0, ow, oh);
      shadeUniforms(s, cache, now, tanY, ow, oh);
      // pass 1 writes skyCol, so it must not also be bound for reading (WebGL refuses the draw: feedback loop)
      bindTex(5, pass === 1 ? lutTex : out.skyCol, s, 'uSkyCol');
      draw();
    }
    // TAA (moving, not lite): blend this frame with the history into the other history buffer, which is then shown
    if (taa) {
      const a = out.histIdx, b = 1 - a;
      if (!out.histValid) {                                      // no history yet: start from this frame
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out.hdrFbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out.histFbo[a]);
        gl.blitFramebuffer(0, 0, out.w, out.h, 0, 0, out.w, out.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
        out.histValid = true;
      }
      gl.useProgram(P.taa.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, out.histFbo[b]);
      gl.viewport(0, 0, out.w, out.h);
      bindTex(0, out.hdr, P.taa, 'uCur'); bindTex(1, out.hist[a], P.taa, 'uHist');
      gl.uniform1f(P.taa.u.uAlpha, TAA_ALPHA);
      draw();
      out.histIdx = b; out.show = out.hist[b]; out.showFbo = out.histFbo[b];
    } else { out.show = out.hdr; out.showFbo = out.hdrFbo; out.histValid = false; }
    postProcess(now, fade);
  }

  function shadeUniforms(s, cache, now, tanY, ow, oh) {
    bindTex(0, cache.hits, s, 'uHits'); bindTex(1, cache.sky, s, 'uSky'); bindTex(6, cache.ring, s, 'uRing');
    bindTex(7, out.ref.hits, s, 'uRHits'); bindTex(8, out.ref.sky, s, 'uRSky'); bindTex(9, out.ref.ring, s, 'uRRing');
    gl.uniform1f(s.u.uRefScale, (out.refScale ?? 1) * out.w / ow);
    if (s.u.uJit) gl.uniform2f(s.u.uJit, ...(cache.jit || [0, 0]));
    if (s.u.uGradK) gl.uniform1f(s.u.uGradK, fullReady ? 1 : MOVE_GRAD);
    bindTex(2, noiseTex, s, 'uNoise'); bindTex(3, mwTex, s, 'uMilkyWay'); bindTex(4, lutTex, s, 'uBlackbody');
    gl.uniform2f(s.u.uGSize, ...cache.used);
    gl.uniform2f(s.u.uOutSize, ow, oh);
    if (s.u.uSkyScale) gl.uniform2f(s.u.uSkyScale, (out.skySize?.[0] ?? ow) / ow, (out.skySize?.[1] ?? oh) / oh);
    gl.uniformMatrix3fv(s.u.uGalaxy, false, galaxy);
    gl.uniform1f(s.u.uTime, now / 1000);
    gl.uniform1f(s.u.uSpin, SPIN);
    gl.uniform1f(s.u.uRin, K.isco(SPIN));
    gl.uniform1f(s.u.uRout, DISK_OUT);
    gl.uniform1f(s.u.uMWBright, LOOK.milkyWay);
    gl.uniform1f(s.u.uStarBright, LOOK.stars);
    gl.uniform1f(s.u.uDiskBright, LOOK.disk);
    gl.uniform2f(s.u.uDiskTemp, ...LOOK.diskTemp);
    gl.uniform1f(s.u.uDust, LOOK.dust);
    gl.uniform1f(s.u.uFalloff, LOOK.falloff);
    gl.uniform1f(s.u.uDensPow, LOOK.densPow);
    if (s.u.uSkyMode) gl.uniform1i(s.u.uSkyMode, 0);
    if (s.u.uShift) gl.uniform1f(s.u.uShift, 0);
    if (s.u.uReality) gl.uniform1f(s.u.uReality, 0);
    if (s.u.uShiftCap) gl.uniform1f(s.u.uShiftCap, LOOK.shiftCap);
  }

  function postProcess(now, fade) {
    // bloom: down the chain, then back up (additive)
    let src = out.show, sw = out.w, sh = out.h;
    gl.useProgram(P.down.p);
    out.mips.forEach((m, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, m.fbo);
      gl.viewport(0, 0, m.w, m.h);
      bindTex(0, src, P.down, 'uSrc');
      gl.uniform2f(P.down.u.uTexel, 1 / sw, 1 / sh);
      gl.uniform1i(P.down.u.uFirst, i === 0 ? 1 : 0);
      draw();
      src = m.tex; sw = m.w; sh = m.h;
    });
    gl.useProgram(P.up.p);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = out.mips.length - 1; i > 0; i--) {
      const from = out.mips[i], to = out.mips[i - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
      gl.viewport(0, 0, to.w, to.h);
      bindTex(0, from.tex, P.up, 'uSrc');
      gl.uniform2f(P.up.u.uTexel, 1 / from.w, 1 / from.h);
      gl.uniform2f(P.up.u.uDstSize, to.w, to.h);
      gl.uniform1f(P.up.u.uWeight, 1.0);
      draw();
    }
    gl.disable(gl.BLEND);

    const c = P.comp;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, out.w, out.h);
    gl.useProgram(c.p);
    bindTex(0, out.show, c, 'uHdr');
    bindTex(1, out.mips[0].tex, c, 'uBloom');
    bindTex(2, out.prev, c, 'uPrev');
    bindTex(3, out.mips[Math.min(4, out.mips.length - 1)].tex, c, 'uHazeTex'); // levels 4+ summed by the up-chain
    gl.uniform1f(c.u.uHaze, LOOK.haze);
    gl.uniform3f(c.u.uHazeTint, ...LOOK.hazeTint);
    gl.uniform1f(c.u.uSaturation, LOOK.saturation);
    gl.uniform1f(c.u.uFade, fade);
    gl.uniform2f(c.u.uOutSize, out.w, out.h);
    gl.uniform1f(c.u.uExposure, LOOK.exposure);
    gl.uniform1f(c.u.uBloomAmt, LOOK.bloom);
    gl.uniform1f(c.u.uBloomNorm, 1 / out.mips.length);
    gl.uniform1f(c.u.uTime, now / 1000);
    gl.uniform1f(c.u.uVignette, LOOK.vignette);
    gl.uniform1f(c.u.uGrain, LOOK.grain);
    draw();
  }

  let budgetCap = Infinity, traceJit = [0, 0], taa = false;
  let lastKey = '', fullRow = 0, refStep = 0, lastMw = -1, fadeStart = -Infinity;
  let jitterIndex = 0;
  let lastOrbit;
  const TAA_ALPHA = 0.75;
  const MOVE_GRAD = 0.6;
  const jitter = [[0, -1/6], [-1/4, 1/6], [1/4, -7/18], [-3/8, -1/18],
    [1/8, 5/18], [-1/8, -5/18], [3/8, 1/18], [-7/16, 7/18]];
  const strips = software ? 28 : 12;

  return function render(now, animatedTime) {
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, QUALITY.dpr, Math.sqrt(3.7e6 / Math.max(1, cssW * cssH)));
    const w = Math.max(32, Math.round(cssW * dpr * (software ? 0.65 : 1)));
    const h = Math.max(32, Math.round(cssH * dpr * (software ? 0.65 : 1)));
    if (!out || out.w !== w || out.h !== h) {
      canvas.width = w;
      canvas.height = h;
      buildBuffers(w, h);
      lastKey = '';
    }

    const [tanX, tanY] = viewport(w, h);
    const key = [r, theta, phi].join();
    let skyPass = lastMw !== mwVersion;
    lastMw = mwVersion;
    if (key !== lastKey) {
      const lw = out.low.w, lh = out.low.h;
      const historyJump = !lastOrbit || Math.abs(r - lastOrbit.r) > r * .03
        || Math.abs(theta - lastOrbit.theta) > .15 || Math.abs(phi - lastOrbit.phi) > .15;
      if (historyJump) out.histValid = false;
      lastOrbit = { r, theta, phi };
      lastKey = key;
      out.cam = cameraFrame();
      fullRow = refStep = 0;
      fullReady = false;
      skyPass = true;
      budgetCap = 600;
      taa = !lite && !reducedMotion.matches;
      const offset = taa ? jitter[jitterIndex++ % jitter.length] : [0, 0];
      traceInto(out.low, lw, lh, 0, lh, out.cam, tanX, tanY, offset);
      if (lite) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, out.ref.fbo);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        out.refScale = 1;
      } else {
        traceJit = offset;
        traceRefine(out.low, out.cam, tanX, tanY, 4, 1, 0.55);
        traceJit = [0, 0];
      }
      budgetCap = Infinity;
    } else if (!fullReady) {
      if (fullRow < out.full.h) {
        const rows = Math.max(4, Math.ceil((software ? 6500 : 100000) / out.full.w));
        const end = Math.min(out.full.h, fullRow + rows);
        traceInto(out.full, out.full.w, out.full.h, fullRow, end, out.cam, tanX, tanY);
        fullRow = end;
      } else {
        traceRefine(out.full, out.cam, tanX, tanY, software ? 4 : 16, strips, 1, refStep, refStep + 1, refStep === 0);
        if (++refStep === strips) {
          fullReady = true;
          skyPass = true;
          taa = false;
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, out.showFbo || out.hdrFbo);
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out.prevFbo);
          gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
          fadeStart = now;
        }
      }
    }
    const fade = fullReady && !reducedMotion.matches ? Math.max(0, 1 - (now - fadeStart) / 300) : 0;
    if (!fullReady || skyPass || fade || !reducedMotion.matches) {
      shadeAndPost(fullReady ? out.full : out.low, animatedTime, tanY, skyPass, fade, fullReady ? 1 : lite ? 0.5 : 0.75);
    }
  };
}

function createFallback() {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return () => {};
  const stars = Array.from({ length: 350 }, (_, i) => {
    const hash = (n) => ((Math.sin((i + n) * 78.233) * 43758.5453) % 1 + 1) % 1;
    return [hash(0), hash(2.3), hash(4.1)];
  });
  let lastFrame = '';
  function ellipse(cx, cy, rx, ry, from = 0, to = Math.PI * 2) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, from, to);
  }

  return function renderFallback(_now, time) {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    const key = [w, h, r, theta, phi, time].join();
    if (key === lastFrame) return;
    lastFrame = key;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const x = w / 2, y = h / 2;
    const radius = h * 2.6 / (r * viewport(w, h)[1]);
    const tilt = Math.cos(theta);
    const diskWidth = radius * 3.25;
    const diskHeight = radius * (.17 + Math.abs(tilt) * 1.75);
    const drift = phi / (Math.PI * 2);
    ctx.fillStyle = '#040509';
    ctx.fillRect(0, 0, w, h);
    const skyGlow = ctx.createRadialGradient(x * 1.2, y * .74, 0, x * 1.2, y * .74, Math.max(w, h) * .65);
    skyGlow.addColorStop(0, '#242539');
    skyGlow.addColorStop(.5, '#0d101e');
    skyGlow.addColorStop(1, '#040509');
    ctx.fillStyle = skyGlow;
    ctx.fillRect(0, 0, w, h);
    for (const [sx, sy, light] of stars) {
      const px = (((sx - drift) % 1) + 1) % 1 * w;
      const py = (((sy - tilt * .19) % 1) + 1) % 1 * h;
      ctx.fillStyle = `rgb(222 229 255 / ${.12 + light ** 3 * .74})`;
      const size = .55 + light ** 5 * 1.45;
      ctx.fillRect(px, py, size, size);
    }
    const haze = ctx.createRadialGradient(x, y, radius * .65, x, y, diskWidth * 1.13);
    haze.addColorStop(0, '#ae492751');
    haze.addColorStop(.35, '#b64d2440');
    haze.addColorStop(1, '#b64d2400');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt * .14 + Math.sin(phi) * .075);
    for (let i = 18; i >= 0; i--) {
      const q = i / 18;
      ctx.lineWidth = Math.max(1, radius * (.045 + q * .065));
      ctx.strokeStyle = `hsla(${26 + (1 - q) * 19}, 96%, ${49 + (1 - q) * 42}%, ${.2 + (1 - q) * .42})`;
      ellipse(0, -tilt * radius * .48, radius * (1.03 + q * .62), radius * (1.05 + q * .33));
      ctx.stroke();
      ellipse(0, tilt * radius * .48, radius * (1.15 + q * 2.1), diskHeight * (.35 + q * .65));
      ctx.stroke();
    }
    ctx.fillStyle = '#020205';
    ellipse(0, 0, radius, radius * .99);
    ctx.fill();
    for (let i = 0; i < 34; i++) {
      const ring = i / 34;
      const phase = time * .00034 / (ring + .4) + phi + i * 2.39996;
      const front = tilt >= 0 ? 0 : Math.PI;
      const gradient = ctx.createLinearGradient(-diskWidth, 0, diskWidth, 0);
      gradient.addColorStop(0, '#e86a2355');
      gradient.addColorStop(.37, '#ffe7aee0');
      gradient.addColorStop(1, '#e9772c55');
      ctx.strokeStyle = i % 5 === 0 ? gradient : `hsla(${26 + 22 * ring}, 98%, ${58 + 35 * ring}%, ${.31 + .2 * (1 - ring)})`;
      ctx.lineWidth = Math.max(.55, radius * (.019 + (1 - ring) * .012));
      const arc = (1 + Math.sin(phase)) * .36;
      ellipse(0, tilt * radius * .5, radius * (1.05 + ring * 2.2), diskHeight * (.48 + ring * .52), front + arc, front + Math.PI - arc * .58);
      ctx.stroke();
    }
    ctx.restore();
    fullReady = true;
  };
}

function useFallback() {
  const replacement = canvas.cloneNode(false);
  replacement.classList.remove('is-dragging');
  canvas.replaceWith(replacement);
  canvas = replacement;
  mode = '2d';
  fullReady = false;
  attachInput(canvas);
  return createFallback();
}

let render;
try {
  render = createGargantua();
  render(performance.now(), 0);
  mode = 'webgl2';
  attachInput(canvas);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (mode === 'webgl2') render = useFallback();
  }, { once: true });
} catch {
  render = useFallback();
}

let lastTime = performance.now();
let animatedTime = 0;
function animate(now) {
  const elapsed = clamp(now - lastTime, 0, 80);
  lastTime = now;
  const weight = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / 105);
  const damp = (value, target) => {
    const next = value + (target - value) * weight;
    return Math.abs(target - next) < 1e-4 ? target : next;
  };
  r = damp(r, targetR);
  theta = damp(theta, targetTheta);
  phi = damp(phi, targetPhi);
  if (!reducedMotion.matches) animatedTime += elapsed;
  try {
    render(now, animatedTime);
  } catch (error) {
    if (mode !== 'webgl2') throw error;
    render = useFallback();
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
