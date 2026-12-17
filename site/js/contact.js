import { $, ready, metrics, t, element, logo, platformName, externalLink, motion } from "/js/shared.js";

const address = "collabs@dogukanhakan.com";
const form = $("#brief");
const query = new URLSearchParams(location.search);
const packageKeyMap = {
  de: "kit.pkg.de",
  en: "kit.pkg.en",
  es: "kit.pkg.es",
  tr: "kit.pkg.tr",
  global: "kit.pkg.global",
  hybrid: "kit.pkg.hybrid",
  single: "kit.pkg.de",
  triple: "kit.pkg.global"
};
const rawPackage = query.get("package");
const packageName = Object.hasOwn(packageKeyMap, rawPackage) ? rawPackage : null;
let snapshot;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const noHover = matchMedia("(any-hover: none)");
const copyError = () => t("contact.copyError", {}, "Could not copy. Please copy manually.");
const copyText = () => t("contact.payCopy", {}, "Copy");
const copiedText = () => t("contact.payCopied", {}, "Copied");
const telegramCopied = () => t("contact.telegramCopied", {}, "Telegram handle copied");
const emailCopied = () => "✓ " + t("contact.copied", {}, "Email address copied.");
const effects = {
  evm: { count: 20, flash: true, colors: ["#f7ab96", "#baaaff", "#86d7f6", "#fbe7a3"] },
  btc: { count: 18, rings: 1, symbol: "₿" },
  sol: { streaks: 9 },
  sui: { count: 16, rings: 3, rise: true },
  apt: { count: 13, streaks: 5, colors: ["#c8e4ff", "#fff", "#a6d1f6"] },
  usd: { count: 13, symbol: "$", rise: true },
  eur: { count: 13, symbol: "€", rise: true },
  try: { count: 13, symbol: "₺", rise: true },
};

async function writeClipboard(value) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {}
  const field = element("textarea");
  field.value = value;
  field.readOnly = true;
  field.tabIndex = -1;
  field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none";
  const prior = document.activeElement;
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    prior?.focus({ preventScroll: true });
  }
}

function addEffect(layer, kind, x, y, vars, text) {
  const node = element("span", kind, text);
  node.style.setProperty("--x", x + "px");
  node.style.setProperty("--y", y + "px");
  for (const [key, value] of Object.entries(vars)) node.style.setProperty("--" + key, value);
  layer.append(node);
}

function sparks(layer, x, y, { count = 0, symbol, colors, rise } = {}) {
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996;
    const distance = 18 + Math.random() * (rise ? 59 : 64);
    const glyph = symbol && i % 3 !== 1 ? symbol : "";
    addEffect(layer, glyph ? "fx-particle fx-symbol" : "fx-particle", x, y, {
      dx: Math.cos(angle) * distance + "px",
      dy: (rise ? -distance : Math.sin(angle) * distance) + "px",
      size: (glyph ? 11 + Math.random() * 8 : 2 + Math.random() * 4) + "px",
      turn: (i % 2 ? 45 : -12) + "deg",
      color: colors?.[i % colors.length] || (i % 2 ? "var(--fx)" : "var(--fx-alt)"),
      wait: i % 4 * 12 + "ms",
      duration: 540 + Math.random() * 240 + "ms",
    }, glyph);
  }
}

const effectTimers = new WeakMap();
function playPaymentEffect(card, button, point) {
  if (reducedMotion.matches) return;
  const layer = $(".pay-fx", card);
  const effect = effects[card.dataset.network];
  const bounds = layer.getBoundingClientRect();
  const trigger = button.getBoundingClientRect();
  const x = (point ? point.x : trigger.left + trigger.width / 2) - bounds.left;
  const y = (point ? point.y : trigger.top + trigger.height / 2) - bounds.top;
  clearTimeout(effectTimers.get(layer));
  layer.replaceChildren();
  if (effect.flash) addEffect(layer, "fx-flash", 0, 0, {});
  for (let i = 0; i < (effect.rings || 0); i++) {
    addEffect(layer, "fx-ring", x, y, {
      wait: i * 65 + "ms",
      color: i % 2 ? "var(--fx-alt)" : "var(--fx)",
      spread: 11 + i * 3,
    });
  }
  for (let i = 0; i < (effect.streaks || 0); i++) {
    addEffect(layer, "fx-streak", 0, bounds.height * (.2 + i * .65 / effect.streaks), {
      weight: i % 3 + 1 + "px",
      size: 30 + i % 4 * 9 + "%",
      travel: bounds.width * 1.08 + "px",
      duration: 420 + i * 43 + "ms",
      wait: i * 28 + "ms",
    });
  }
  sparks(layer, x, y, effect);
  effectTimers.set(layer, setTimeout(() => layer.replaceChildren(), 1050));
}

function playEmailEffect(button) {
  if (reducedMotion.matches) return;
  const { left, top, width, height } = button.getBoundingClientRect();
  const layer = element("div", "email-fx");
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = left + width / 2 + "px";
  layer.style.top = top + height / 2 + "px";
  document.body.append(layer);
  sparks(layer, 0, 0, { count: 16 });
  setTimeout(() => layer.remove(), 850);
}

const emailStatus = $("#email-copy-status");
const telegramStatus = $("#telegram-status");
const paymentStatus = $("#payment-status");
const timers = new WeakMap();
const activeFeedback = new Map();

function showFeedback(owner, success, options) {
  const { status, message, label, effect, duration, inline = false } = options;
  clearTimeout(timers.get(owner));
  owner.classList.remove("is-copied", "is-copy-error", "is-lit", "is-fading");
  if (inline) void owner.offsetWidth;
  const update = () => {
    status.textContent = success ? message() : copyError();
    if (label) label.textContent = success ? copiedText() : copyText();
  };
  const feedback = { update };
  activeFeedback.set(status, feedback);
  update();
  if (success && effect && !inline) void owner.offsetWidth;
  owner.classList.add(inline ? "is-lit" : success ? "is-copied" : "is-copy-error");
  if (success) effect?.();
  function clear() {
    owner.classList.remove("is-copied", "is-copy-error", "is-fading");
    if (label) label.textContent = copyText();
    if (activeFeedback.get(status) === feedback) {
      activeFeedback.delete(status);
      status.textContent = "";
    }
  }
  timers.set(owner, setTimeout(() => {
    if (!inline) {
      clear();
      return;
    }
    owner.classList.remove("is-lit");
    owner.classList.add("is-fading");
    timers.set(owner, setTimeout(clear, 430));
  }, duration));
}

const emailButton = $("#copy-email");
emailButton.addEventListener("click", async () => {
  const success = await writeClipboard(address);
  showFeedback(emailStatus, success, {
    status: emailStatus, message: emailCopied, effect: () => playEmailEffect(emailButton), duration: 2000, inline: true,
  });
});

const telegramButton = $("#copy-telegram");
telegramButton.addEventListener("click", async () => {
  const success = await writeClipboard("@iamdogukanhakan");
  showFeedback(telegramButton, success, { status: telegramStatus, message: telegramCopied, duration: 1800 });
});

const paymentCards = [...document.querySelectorAll(".pay-card")];
for (const card of paymentCards) {
  const button = $(".pay-copy-btn", card);
  const label = $("span[data-i18n]", button);
  const spacer = element("span", "pay-copy-width", copiedText());
  spacer.setAttribute("aria-hidden", "true");
  label.before(spacer);
  button.addEventListener("click", async (event) => {
    const point = event.detail ? { x: event.clientX, y: event.clientY } : null;
    const success = await writeClipboard($(".pay-addr-full", card).textContent);
    showFeedback(card, success, {
      status: paymentStatus, label, message: copiedText, duration: 2200,
      effect: () => playPaymentEffect(card, button, point),
    });
  });
  card.addEventListener("click", (event) => {
    if ((noHover.matches || event.pointerType === "touch") && !event.target.closest(".pay-copy-btn")) {
      card.classList.toggle("is-revealed");
    }
  });
  card.addEventListener("keydown", (event) => {
    if (event.target === card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      card.classList.toggle("is-revealed");
    }
  });
}
document.querySelectorAll(".pay-networks li").forEach((badge, index) => {
  badge.style.setProperty("--chain-wait", index * 54 + "ms");
});

function refreshCopyLanguage() {
  for (const card of paymentCards) {
    $(".pay-copy-width", card).textContent = copiedText();
    if (card.classList.contains("is-copied")) $("span[data-i18n]", $(".pay-copy-btn", card)).textContent = copiedText();
  }
  for (const feedback of activeFeedback.values()) feedback.update();
}

function compose(event) {
  event.preventDefault();
  const fields = new FormData(form);
  const brand = String(fields.get("brand")).trim();
  const message = String(fields.get("message")).trim();
  if (!brand || !message) {
    const input = form.elements.namedItem(!brand ? "brand" : "message");
    input.value = "";
    input.reportValidity();
    return;
  }
  const type = t("contact." + fields.get("type"));
  const budget = fields.get("budget") || t("contact.discuss");
  const packageLabel = packageName ? t(packageKeyMap[packageName]) : "";
  const subject = [type, brand, packageLabel].filter(Boolean).join(" · ").replace(/[\r\n]/g, " ");
  const body = [
    t("contact.brand") + " · " + brand,
    t("contact.type") + " · " + type,
    packageLabel ? t("kit.package") + " · " + packageLabel : "",
    t("contact.budget") + " · " + budget,
    "",
    message
  ].filter((line, index) => index !== 2 || line).join("\r\n");
  location.href = "mailto:" + address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

function render() {
  const notice = $("#brief-package");
  if (notice && packageName) {
    notice.textContent = t("kit.package") + " · " + t(packageKeyMap[packageName]);
    notice.hidden = false;
  }
  const grid = $("#channels");
  if (!grid || !snapshot) return;
  const { data } = snapshot;
  if (!data) {
    grid.replaceChildren(element("p", "muted", t("ui.unavailable")));
    return;
  }
  const links = (data.social?.channels || []).flatMap((channel) => {
    const name = platformName(channel.platform);
    const link = externalLink(channel.url, "panel channel");
    if (!name || !link) return [];
    link.dataset.tilt = "";
    const label = element("span");
    const details = [name];
    if (channel.lang !== "global") details.push(channel.lang.toUpperCase());
    if (channel.status === "coming_soon") details.push(t("ui.soon"));
    label.append(element("strong", "", channel.handle), element("small", "", details.join(" · ")));
    link.append(logo(channel.platform), label);
    return [link];
  });
  grid.replaceChildren(...links);
  motion(grid);
}

if (form && ["sponsor", "studio", "ai"].includes(query.get("type"))) form.elements.namedItem("type").value = query.get("type");
form?.addEventListener("submit", compose);
document.addEventListener("dh:language", () => {
  refreshCopyLanguage();
  render();
});
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
