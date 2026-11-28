import { mountSeason } from "/js/seasonal.js";

const root = document.documentElement;
const languages = new Set(["en", "de", "es", "tr"]);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const monoLogos = new Set(["x", "tiktok", "threads", "github"]);
const platforms = { instagram: "Instagram", youtube: "YouTube", x: "X", tiktok: "TikTok", threads: "Threads", facebook: "Facebook", github: "GitHub" };

export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

export function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content != null) node.textContent = content;
  return node;
}

function stored(key, value) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function json(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) throw new Error(path + ": " + response.status);
  return response.json();
}

const dictionaries = new Map();
let words = {};
let languageRequest = 0;
let language = "en";
export const lang = () => language;

function dictionary(code) {
  if (!dictionaries.has(code)) {
    dictionaries.set(code, json("/i18n/" + code + ".json").catch((error) => {
      dictionaries.delete(code);
      throw error;
    }));
  }
  return dictionaries.get(code);
}

export function t(key, values = {}, fallback = "") {
  return (words[key] ?? fallback).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

export function localized(value) {
  return typeof value === "string" ? value : value?.[language] || value?.en || "";
}

function updateThemeLabel() {
  const light = root.dataset.theme === "light";
  $("#theme")?.setAttribute("aria-label", t(light ? "nav.dark" : "nav.light", {}, light ? "Switch to dark theme" : "Switch to light theme"));
}

function setTheme(next) {
  root.dataset.theme = next;
  stored("dh_theme", next);
  updateThemeLabel();
  document.dispatchEvent(new Event("dh:theme"));
}

async function setLanguage(code, save = false) {
  const request = ++languageRequest;
  let next;
  try {
    next = await dictionary(code);
  } catch {
    if (save) return;
    code = "en";
    next = await dictionary("en").catch(() => ({}));
  }
  if (request !== languageRequest) return;
  language = code;
  words = next;
  root.lang = code;
  if (save) {
    stored("dh_lang", code);
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    history.replaceState(null, "", url);
  }
  for (const node of $$("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n, {}, node.textContent);
  }
  for (const [dataKey, attribute] of [["i18nLabel", "aria-label"], ["i18nPlaceholder", "placeholder"], ["i18nContent", "content"]]) {
    const selector = "[data-" + dataKey.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) + "]";
    for (const node of $$(selector)) node.setAttribute(attribute, t(node.dataset[dataKey], {}, node.getAttribute(attribute) || ""));
  }
  $$("[data-lang]").forEach((node) => node.setAttribute("aria-pressed", String(node.dataset.lang === code)));
  updateThemeLabel();
  document.dispatchEvent(new Event("dh:language"));
}

const queryLanguage = new URLSearchParams(location.search).get("lang")?.toLowerCase();
const savedLanguage = stored("dh_lang");

async function detectLanguage() {
  try {
    const code = sessionStorage.getItem("dh_geo_lang");
    if (languages.has(code)) return code;
  } catch {}
  const browser = (navigator.language || "").toLowerCase().split("-")[0];
  let code = languages.has(browser) ? browser : "en";
  try {
    const response = await fetch("/api/geo", { signal: AbortSignal.timeout(1600) });
    if (response.ok) {
      const geo = await response.json();
      if (languages.has(geo.lang)) code = geo.lang;
    }
  } catch {}
  try { sessionStorage.setItem("dh_geo_lang", code); } catch {}
  return code;
}

export const ready = (async () => {
  const code = languages.has(queryLanguage) ? queryLanguage : languages.has(savedLanguage) ? savedLanguage : await detectLanguage();
  if (!languageRequest) await setLanguage(code);
})();

const page = document.body.dataset.page;
if (page) {
  const assistant = import("/js/assistant.js");
  window.openConcierge = (preset) => assistant.then(({ openConcierge }) => openConcierge(preset));
  ready.then(() => mountSeason(t, element));
}

$("#theme")?.addEventListener("click", () => setTheme(root.dataset.theme === "light" ? "dark" : "light"));
for (const node of $$("[data-lang]")) node.addEventListener("click", () => setLanguage(node.dataset.lang, true));

const menu = $("#menu");
const navigation = $("#navigation");
function setMenu(open) {
  menu?.setAttribute("aria-expanded", String(open));
  navigation?.classList.toggle("is-open", open);
}
menu?.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation?.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu?.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(min-width: 1050px)").addEventListener("change", () => setMenu(false));

let snapshotRequest;
export function metrics() {
  snapshotRequest ??= (async () => {
    for (const [path, cached] of [["/public_metrics.json", false], ["/media_kit_fallback.json", true]]) {
      try {
        const data = await json(path);
        if (!data || typeof data !== "object" || !data.schema_version || !data.youtube || !data.social) continue;
        return { data, cached };
      } catch {
        // Try the bundled backup if the feed is unavailable or malformed.
      }
    }
    return { data: null, cached: false };
  })();
  return snapshotRequest;
}

export function number(value, compact = false) {
  return Number.isFinite(value)
    ? new Intl.NumberFormat(language, compact ? { notation: "compact", maximumFractionDigits: 2 } : {}).format(value)
    : "·";
}

export function timestamp(selector, value, cached = false) {
  const node = $(selector);
  if (!node) return;
  const date = value ? new Date(value) : null;
  node.hidden = !date || Number.isNaN(date.getTime());
  if (node.hidden) return;
  const hasTime = value.includes("T");
  const display = new Intl.DateTimeFormat(language, hasTime
    ? { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }
    : { dateStyle: "medium", timeZone: "UTC" }).format(date);
  const time = element("time", "", display + (hasTime ? " UTC" : ""));
  time.dateTime = value;
  node.replaceChildren(t(cached ? "ui.snapshot" : "ui.updated") + " · ", time);
}

export function status(selector, key) {
  const node = $(selector);
  if (node) {
    node.hidden = !key;
    node.textContent = key ? t(key) : "";
  }
}

const countValues = new WeakMap();
const animated = new WeakSet();
const revealObserver = typeof IntersectionObserver === "function"
  ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.boundingClientRect.top > window.innerHeight) continue;
      entry.target.classList.remove("reveal-pending");
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0, rootMargin: "80px 0px 80px 0px" })
  : null;
let revealSweepQueued = false;
function revealInView() {
  revealSweepQueued = false;
  const cutoff = window.innerHeight + 80;
  for (const node of $$(".reveal-pending")) {
    if (node.getBoundingClientRect().top <= cutoff) {
      node.classList.remove("reveal-pending");
      revealObserver?.unobserve(node);
    }
  }
}
window.addEventListener("scroll", () => {
  if (revealSweepQueued) return;
  revealSweepQueued = true;
  requestAnimationFrame(revealInView);
}, { passive: true });
const countObserver = typeof IntersectionObserver === "function"
  ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      countObserver.unobserve(entry.target);
      const node = entry.target;
      const value = countValues.get(node);
      const start = performance.now();
      animated.add(node);
      const tick = (now) => {
        if (countValues.get(node) !== value) return;
        const progress = reducedMotion.matches ? 1 : Math.min(1, (now - start) / 850);
        node.textContent = number(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  })
  : null;

export function count(selector, value, compact = false) {
  const node = $(selector);
  if (!node) return;
  node.dataset.count = Number.isFinite(value) ? String(value) : "";
  countValues.set(node, value);
  node.textContent = number(value, compact);
  if (!compact && Number.isFinite(value) && !reducedMotion.matches && !animated.has(node)) countObserver?.observe(node);
}

export function motion(scope = document) {
  if (reducedMotion.matches) return;
  $$("[data-reveal]", scope).forEach((node, index) => {
    if (node.dataset.revealBound || !revealObserver) return;
    node.dataset.revealBound = "true";
    if (node.getBoundingClientRect().top <= window.innerHeight + 60) return;
    node.style.setProperty("--delay", Math.min(index % 5, 4) * 35 + "ms");
    node.classList.add("reveal-pending");
    revealObserver.observe(node);
  });
  for (const node of $$("[data-tilt]", scope)) {
    if (node.dataset.tiltBound) continue;
    node.dataset.tiltBound = "true";
    let bounds;
    node.addEventListener("pointerenter", () => { bounds = node.getBoundingClientRect(); });
    node.addEventListener("pointermove", (event) => {
      if (!bounds || !finePointer.matches || reducedMotion.matches || event.pointerType === "touch") return;
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      node.style.setProperty("--mx", x * 100 + "%");
      node.style.setProperty("--my", y * 100 + "%");
      node.style.setProperty("--rx", (.5 - y) * 6 + "deg");
      node.style.setProperty("--ry", (x - .5) * 6 + "deg");
    });
    node.addEventListener("pointerleave", () => {
      bounds = undefined;
      for (const name of ["--rx", "--ry", "--mx", "--my"]) node.style.removeProperty(name);
    });
  }
}
motion();

export const platformName = (platform) => platforms[platform] || "";
export function logo(platform) {
  if (!platformName(platform)) return null;
  const box = element("span", "logo");
  box.setAttribute("aria-hidden", "true");
  const mono = monoLogos.has(platform);
  for (const variant of mono ? ["light", "dark"] : [""]) {
    const img = element("img", variant && "logo-" + variant);
    img.src = "/assets/logos/" + platform + (variant === "dark" ? "-white" : "") + ".png";
    img.alt = "";
    img.width = 24;
    img.height = 24;
    box.append(img);
  }
  return box;
}

function httpsURL(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
export function externalLink(url, className, label) {
  const parsed = httpsURL(url);
  if (!parsed) return null;
  const link = element("a", className, label);
  link.href = parsed.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

export function clip(poster, fallback = "") {
  const img = element("img", "cover-img");
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  const source = /^\/assets\/covers\/[\w-]+\.webp$/.test(poster || "") ? poster : httpsURL(poster)?.href;
  const reserve = httpsURL(fallback)?.href;
  if (source || reserve) img.src = source || reserve;
  img.addEventListener("error", () => {
    if (reserve && img.src !== reserve) img.src = reserve;
    else img.hidden = true;
  });
  return img;
}

export const youtubeId = (id) => /^[A-Za-z0-9_-]{11}$/.test(id || "");
export const youtubePoster = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export function videoStats(item, full = false) {
  const chips = element("span", "chips");
  for (const [field, key, icon] of [["view_count", "ui.views", "▶"], ["like_count", "ui.likes", "♥"], ["comment_count", "ui.comments", "◌"]]) {
    if (!Number.isFinite(item[field]) || (!full && field === "comment_count")) continue;
    const label = t(key);
    const chip = element("span", "", (full ? label + " " : icon + " ") + number(item[field], !full));
    chip.title = label + " · " + number(item[field]);
    if (!full) chip.setAttribute("aria-label", chip.title);
    chips.append(chip);
  }
  return chips;
}

let dialog;
let opener;
function modal() {
  if (dialog) return dialog;
  dialog = element("dialog", "player");
  dialog.setAttribute("aria-labelledby", "player-title");
  const head = element("div", "player-head");
  const title = element("h2");
  title.id = "player-title";
  const close = element("button", "icon-button", "×");
  close.type = "button";
  close.autofocus = true;
  close.addEventListener("click", () => dialog.close());
  head.append(title, close);
  dialog.append(head, element("div", "player-body"));
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    $(".player-body", dialog).replaceChildren();
    opener?.focus({ preventScroll: true });
  });
  document.body.append(dialog);
  return dialog;
}

function frame(src, title, className) {
  const node = element("iframe", className);
  node.src = src;
  node.title = title;
  node.referrerPolicy = "strict-origin-when-cross-origin";
  node.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  node.allowFullscreen = true;
  return node;
}

export function openVideo(item, platform, title, trigger) {
  const viewer = modal();
  if (viewer.open) return;
  opener = trigger;
  $("#player-title", viewer).textContent = title;
  $(".player-head button", viewer).setAttribute("aria-label", t("ui.close"));
  const body = $(".player-body", viewer);
  body.replaceChildren();
  const watch = externalLink(item.url, "button primary", t("ui.watch", { platform: platformName(platform) }));
  if (platform === "youtube" && youtubeId(item.id)) {
    const url = new URL("https://www.youtube-nocookie.com/embed/" + item.id);
    url.search = "autoplay=1&rel=0";
    body.append(frame(url.href, title, "yt-frame"), videoStats(item, true));
    if (watch) body.append(watch);
  } else if (platform === "instagram") {
    const layout = element("div", "ig-layout");
    const poster = clip(item.poster);
    poster.loading = "eager";
    poster.alt = title;
    const info = element("div");
    const actions = element("div", "actions");
    info.append(videoStats(item, true), actions);
    if (watch) actions.append(watch);
    if (/^[\w-]+$/.test(item.shortcode || "")) {
      const load = element("button", "button", t("ui.embed"));
      load.type = "button";
      load.addEventListener("click", () => {
        const postType = item.format?.toLowerCase().includes("carousel") ? "p" : "reel";
        const src = "https://www.instagram.com/" + postType + "/" + item.shortcode + "/embed/";
        const player = frame(src, title + " · Instagram", "ig-frame");
        layout.replaceWith(player);
        if (watch) body.append(watch);
        $(".player-head button", viewer).focus();
      });
      actions.append(load);
    }
    layout.append(poster, info);
    body.append(layout);
  } else if (watch) {
    body.append(watch);
  }
  viewer.showModal();
}

export function videoButton(item, platform, title, className) {
  const button = element("button", "media-card " + className);
  button.type = "button";
  button.dataset.tilt = "";
  button.setAttribute("aria-label", t("ui.play") + " · " + title);
  button.addEventListener("click", () => openVideo(item, platform, title, button));
  return button;
}

export function playIcon() {
  const icon = element("span", "play");
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

const charts = new Map();
export function colors() {
  const style = getComputedStyle(root);
  return Object.fromEntries(["ember", "ember-soft", "ice", "mint", "amber", "muted", "line"].map((key) => [key, style.getPropertyValue("--" + key).trim()]));
}

export function chart(selector, type, labels, datasets, config = {}) {
  const canvas = $(selector);
  if (!canvas) return;
  const panel = canvas.closest(".chart-panel");
  const box = canvas.parentElement;
  const notice = $(".chart-notice", panel);
  const details = $(".chart-data", panel);
  charts.get(canvas)?.destroy();
  charts.delete(canvas);
  const available = Boolean(labels.length && datasets.some((series) => series.data.some(Number.isFinite)));
  const canChart = available && typeof globalThis.Chart === "function";
  box.hidden = !canChart;
  notice.hidden = canChart;
  if (!canChart) details.open = available;
  notice.textContent = t(available ? "ui.chartUnavailable" : "ui.unavailable");
  notice.dataset.i18n = available ? "ui.chartUnavailable" : "ui.unavailable";
  details.hidden = !available;
  const table = element("table");
  const head = table.createTHead().insertRow();
  const format = config.percent ? (n) => Number.isFinite(n) ? number(n) + "%" : "·" : (n) => number(n);
  for (const name of [config.column || "", ...datasets.map((series) => series.label)]) {
    const th = element("th", "", name);
    th.scope = "col";
    head.append(th);
  }
  const rows = table.createTBody();
  labels.forEach((label, index) => {
    const row = rows.insertRow();
    const th = element("th", "", label);
    th.scope = "row";
    row.append(th);
    datasets.forEach((series) => { row.insertCell().textContent = format(series.data[index]); });
  });
  $("div", details).replaceChildren(table);
  if (!canChart) return;
  const palette = colors();
  const ticks = { color: palette.muted, font: { family: "Inter, system-ui", size: 11 } };
  const y = { ticks: { ...ticks, maxTicksLimit: 6, callback: (n) => config.percent ? n + "%" : number(n, true) }, grid: { color: palette.line } };
  if (config.percent) Object.assign(y, { beginAtZero: true, max: 100 });
  else if (type === "bar") y.beginAtZero = true;
  try {
    charts.set(canvas, new globalThis.Chart(canvas, {
      type,
      data: { labels, datasets },
      options: {
        locale: language,
        responsive: true,
        maintainAspectRatio: false,
        animation: reducedMotion.matches ? false : { duration: 400 },
        interaction: { mode: "index", intersect: false },
        scales: { x: { ticks, grid: { display: false } }, ...(config.axes || { y }) },
        plugins: {
          legend: { display: datasets.length > 1, position: "bottom", labels: { color: palette.muted, boxWidth: 12 } },
          tooltip: { callbacks: { label: (ctx) => ctx.dataset.label + " · " + format(ctx.raw) } }
        }
      }
    }));
  } catch {
    box.hidden = true;
    notice.hidden = false;
    notice.textContent = t("ui.chartUnavailable");
    details.open = true;
  }
}

export function growthChart(selector, points) {
  const usable = Array.isArray(points) ? points.filter((point) => /^\d{4}-\d{2}-\d{2}$/.test(point.date) && Number.isFinite(point.views)) : [];
  const dates = new Intl.DateTimeFormat(language, { month: "short", day: "numeric", timeZone: "UTC" });
  const palette = colors();
  chart(selector, "line", usable.map((point) => dates.format(new Date(point.date))), [{
    label: t("ui.views"),
    data: usable.map((point) => point.views),
    borderColor: palette.ember,
    backgroundColor: palette["ember-soft"],
    pointBackgroundColor: palette.ember,
    pointRadius: 3,
    fill: true,
    spanGaps: false
  }], { column: t("ui.date") });
}
