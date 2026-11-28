import { $, element, lang, ready, t } from "/js/shared.js";
import { getActiveSeason } from "/js/seasonal.js";

const page = document.body.dataset.page;
const email = "collabs@dogukanhakan.com";
const maxTurns = 6;
const greetingIndex = 1 + Math.floor(Math.random() * 3);
const storageKey = "dh_concierge";
let messages = [];
let handoff = "";
let remaining = maxTurns;
let busy = false;
let opener;
let rateDate;
const utcDate = () => new Date().toISOString().slice(0, 10);

function session(key, value) {
  try {
    if (value !== undefined) sessionStorage.setItem(key, value);
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
try {
  const previous = JSON.parse(session(storageKey));
  if (Array.isArray(previous?.messages)) {
    messages = previous.messages.slice(-12);
    remaining = Math.max(0, maxTurns - messages.filter(({ role }) => role === "user").length);
    if (!remaining) handoff = "limited";
    else if (previous.rateDate === utcDate()) {
      handoff = "rate";
      rateDate = previous.rateDate;
    }
  }
} catch {}

function button(label, className = "button") {
  const node = element("button", className, label);
  node.type = "button";
  return node;
}

const widget = element("div", "concierge");
const fab = button("", "concierge-fab");
fab.setAttribute("aria-expanded", "false");
fab.setAttribute("aria-controls", "concierge-panel");
const bubble = element("div", "concierge-greeting");
bubble.hidden = true;
const greet = button("", "greeting-open");
const dismiss = button("×", "icon-button");
bubble.append(greet, dismiss);

const panel = element("section", "concierge-panel");
panel.id = "concierge-panel";
panel.hidden = true;
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-labelledby", "concierge-title");
const header = element("header", "concierge-head");
const title = element("h2");
title.id = "concierge-title";
const close = button("×", "icon-button");
header.append(title, close);

const log = element("div", "concierge-log");
log.setAttribute("role", "log");
const prompts = element("div", "filters concierge-prompts");
const status = element("p", "caption muted concierge-status");
status.setAttribute("role", "status");
const form = element("form", "concierge-form");
const input = element("input");
input.maxLength = 400;
input.required = true;
const send = button("", "button primary");
send.type = "submit";
form.append(input, send);
const direct = button("", "concierge-direct");
const handoffCard = element("div", "concierge-handoff");
handoffCard.setAttribute("aria-live", "polite");
handoffCard.hidden = true;
const handoffHeading = element("strong");
const handoffCopy = element("p");
const mailto = element("a", "button");
handoffCard.append(handoffHeading, handoffCopy, mailto);
panel.append(header, log, prompts, status, form, direct, handoffCard);
widget.append(panel, bubble, fab);
document.body.append(widget);

function save() {
  session(storageKey, JSON.stringify({ messages, rateDate: handoff === "rate" ? rateDate : null }));
}

function hideGreeting() {
  bubble.hidden = true;
  session("dh_concierge_greeted", "1");
}

function emailBrief() {
  const draft = input.value.trim();
  const transcript = messages.filter(({ role }) => role === "user").map(({ content }) => content);
  if (draft && draft !== transcript.at(-1)) transcript.push(draft);
  const body = transcript.length
    ? transcript.map((line) => "• " + line).join("\r\n")
    : t("assistant.emailStart");
  mailto.href = "mailto:" + email + "?subject=" + encodeURIComponent(t("assistant.emailSubject"))
    + "&body=" + encodeURIComponent(body);
}

function render() {
  if (handoff === "rate" && rateDate !== utcDate()) handoff = "";
  const blocked = handoff === "limited" || handoff === "rate" || !remaining;
  title.textContent = t("assistant.title");
  fab.textContent = t("assistant.title");
  greet.textContent = t("assistant." + page + "Greeting" + greetingIndex);
  close.setAttribute("aria-label", t("ui.close"));
  dismiss.setAttribute("aria-label", t("ui.close"));
  input.setAttribute("aria-label", t("assistant.input"));
  input.placeholder = t("assistant.input");
  input.readOnly = busy;
  form.hidden = blocked;
  send.disabled = busy;
  send.textContent = t("assistant.send");
  direct.textContent = t("assistant.direct");
  direct.hidden = Boolean(handoff);
  handoffCard.hidden = !handoff;
  handoffHeading.textContent = t("assistant.handoff");
  handoffCopy.textContent = t("assistant." + (handoff || "direct") + "Copy");
  mailto.textContent = email;
  emailBrief();
  status.textContent = busy ? t("assistant.wait") : t("assistant.remaining", { count: remaining });
  const showPrompts = !messages.length && !busy && !blocked;
  prompts.hidden = !showPrompts;
  if (showPrompts) {
    prompts.replaceChildren(...[1, 2, 3].map((index) => {
      const chip = button(t("assistant." + page + "Prompt" + index));
      chip.addEventListener("click", () => {
        input.value = chip.textContent;
        emailBrief();
        input.focus();
      });
      return chip;
    }));
  }
  log.replaceChildren(...messages.map(({ role, content }) => {
    const line = element("p", "chat-message chat-" + role, content);
    line.setAttribute("aria-label", t(role === "user" ? "assistant.you" : "assistant.title"));
    return line;
  }));
  log.hidden = !messages.length;
  log.scrollTop = log.scrollHeight;
}

function closePanel() {
  panel.hidden = true;
  fab.setAttribute("aria-expanded", "false");
  (opener && !opener.closest("[hidden]") ? opener : fab).focus({ preventScroll: true });
}

export async function openConcierge(preset) {
  const source = document.activeElement;
  await ready;
  if (panel.hidden) opener = source;
  hideGreeting();
  panel.hidden = false;
  fab.setAttribute("aria-expanded", "true");
  if (typeof preset === "string" && preset.trim() && !busy) input.value = preset.trim().slice(0, 400);
  render();
  (form.hidden ? mailto : input).focus({ preventScroll: true });
}

fab.addEventListener("click", () => panel.hidden ? openConcierge() : closePanel());
greet.addEventListener("click", () => openConcierge());
dismiss.addEventListener("click", () => { hideGreeting(); fab.focus(); });
close.addEventListener("click", closePanel);
widget.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !panel.hidden) closePanel();
});
input.addEventListener("input", emailBrief);
direct.addEventListener("click", () => {
  handoff = "direct";
  render();
  mailto.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const intent = input.value.trim();
  if (!intent || busy || form.hidden) return;
  const outgoing = [...messages, { role: "user", content: intent }];
  const season = getActiveSeason(new Date(), new URLSearchParams(location.search).get("season"));
  busy = true;
  render();
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({ messages: outgoing, page, lang: lang(), season: season?.id || null })
    });
    const data = await response.json();
    if (response.ok && data.ok && typeof data.reply === "string") {
      messages = [...outgoing, { role: "assistant", content: data.reply }];
      remaining = Number.isInteger(data.remaining) ? data.remaining : data.limitReached ? 0 : remaining - 1;
      input.value = "";
      handoff = data.limitReached ? "limited" : "";
    } else {
      handoff = response.status === 429 ? "rate" : "offline";
      if (handoff === "rate") rateDate = utcDate();
    }
  } catch {
    handoff = "offline";
  } finally {
    busy = false;
    save();
    render();
    if (!panel.hidden && handoff) mailto.focus({ preventScroll: true });
  }
});

document.addEventListener("dh:language", render);
ready.then(() => {
  render();
  widget.classList.add("concierge-ready");
});
setTimeout(() => {
  if (panel.hidden && !session("dh_concierge_greeted") && !messages.length) bubble.hidden = false;
}, 4500);
