import { $, ready, metrics, t, element, logo, platformName, externalLink, motion } from "/js/shared.js";

const address = "collabs@dogukanhakan.com";
const form = $("#brief");
const query = new URLSearchParams(location.search);
const packageName = new Set(["single", "triple", "hybrid"]).has(query.get("package")) ? query.get("package") : null;
let snapshot;
let toastTimer;
let toastKey;

function toast(key) {
  toastKey = key;
  const node = $("#toast");
  if (!node) return;
  clearTimeout(toastTimer);
  node.textContent = t(key);
  toastTimer = setTimeout(() => {
    toastKey = null;
    node.textContent = "";
  }, 3400);
}

async function copyEmail() {
  try {
    if (!navigator.clipboard) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(address);
    toast("contact.copied");
  } catch {
    const field = element("textarea");
    field.value = address;
    field.readOnly = true;
    field.style.position = "fixed";
    field.style.opacity = "0";
    const prior = document.activeElement;
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch {}
    field.remove();
    prior?.focus();
    toast(copied ? "contact.copied" : "contact.copyError");
  }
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
  const packageLabel = packageName ? t("kit." + packageName) : "";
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
    notice.textContent = t("kit.package") + " · " + t("kit." + packageName);
    notice.hidden = false;
  }
  if (toastKey && $("#toast")) $("#toast").textContent = t(toastKey);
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
$("#copy-email")?.addEventListener("click", copyEmail);
document.addEventListener("dh:language", render);
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
