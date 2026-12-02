import { element, lang, ready, t, copyText } from "/js/shared.js";

const page = document.body.dataset.page;
const email = "collabs@dogukanhakan.com";
const maxTurns = 6;
const greetingIndex = 1 + Math.floor(Math.random() * 3);
const storageKey = "dh_concierge";
let messages = [];
let handoff = "";
let remaining = maxTurns;
let busy = false;
let lastIntent = "";
let unsentDrafts = [];
let copyResult = "";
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
    } else if (typeof previous.lastIntent === "string" && previous.lastIntent.trim()) {
      lastIntent = previous.lastIntent.slice(0, 400);
      handoff = "offline";
    }
  }
} catch {}

function button(label, className = "button") {
  const node = element("button", className, label);
  node.type = "button";
  return node;
}

function mascot() {
  const badge = element("span", "mascot-badge");
  badge.setAttribute("aria-hidden", "true");
  const image = element("img");
  image.src = "/assets/ai-mascot.png";
  image.alt = "";
  image.width = 276;
  image.height = 348;
  const eyes = element("span", "mascot-eyes");
  eyes.append(element("i", "mascot-eye"), element("i", "mascot-eye"));
  badge.append(image, eyes);
  return badge;
}

const widget = element("div", "concierge");
const fab = button("", "concierge-fab");
const fabLabel = element("span");
fab.append(mascot(), fabLabel);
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
const titleGroup = element("div", "concierge-title-group");
titleGroup.append(mascot(), title);
header.append(titleGroup, close);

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
const retry = button("");
const copyEmail = button("");
const copyFeedback = element("span", "caption");
copyFeedback.setAttribute("role", "status");
const handoffActions = element("div", "handoff-actions");
handoffActions.append(retry, copyEmail, mailto);
handoffCard.append(handoffHeading, handoffCopy, handoffActions, copyFeedback);
panel.append(header, log, prompts, status, form, direct, handoffCard);
widget.append(panel, bubble, fab);
document.body.append(widget);

function save() {
  session(storageKey, JSON.stringify({ messages, lastIntent: handoff === "offline" ? lastIntent : "", rateDate: handoff === "rate" ? rateDate : null }));
}

function hideGreeting() {
  bubble.hidden = true;
  document.body.dataset.greetingOpen = "false";
  session("dh_concierge_greeted", "1");
}

function emailBrief() {
  const draft = input.value.trim();
  const transcript = messages.filter(({ role }) => role === "user").map(({ content }) => content);
  for (const prev of unsentDrafts) {
    if (prev && !transcript.includes(prev)) transcript.push(prev);
  }
  if (lastIntent && lastIntent !== transcript.at(-1)) transcript.push(lastIntent);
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
  fabLabel.textContent = t("assistant.title");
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
  retry.textContent = t("assistant.retry");
  copyEmail.textContent = t("assistant.copyEmail");
  copyFeedback.textContent = copyResult ? t(copyResult) : "";
  retry.hidden = copyEmail.hidden = handoff !== "offline" || !lastIntent;
  widget.classList.toggle("is-typing", busy);
  emailBrief();
  status.hidden = busy;
  status.textContent = busy ? "" : t("assistant.remaining", { count: remaining });
  const showPrompts = !messages.length && !lastIntent && !busy && !blocked;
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
  const visibleMessages = lastIntent ? [...messages, { role: "user", content: lastIntent }] : messages;
  log.replaceChildren(...visibleMessages.map(({ role, content }, index) => {
    const line = element("p", "chat-message chat-" + role, content);
    line.setAttribute("aria-label", t(role === "user" ? "assistant.you" : "assistant.title"));
    if (handoff === "offline" && index === visibleMessages.length - 1) line.classList.add("chat-failed");
    return line;
  }));
  if (busy) {
    const typing = element("div", "chat-message chat-assistant chat-typing");
    const dots = element("span", "typing-dots");
    dots.setAttribute("aria-hidden", "true");
    dots.append(element("span"), element("span"), element("span"));
    typing.append(mascot(), element("span", "typing-label", t("assistant.typing")), dots);
    log.append(typing);
  }
  log.hidden = !visibleMessages.length;
  log.scrollTop = log.scrollHeight;
}

function closePanel() {
  panel.hidden = true;
  document.body.dataset.conciergeOpen = "false";
  fab.setAttribute("aria-expanded", "false");
  (opener && !opener.closest("[hidden]") ? opener : fab).focus({ preventScroll: true });
}

export async function openConcierge(preset) {
  const source = document.activeElement;
  await ready;
  if (panel.hidden) opener = source;
  hideGreeting();
  panel.hidden = false;
  document.body.dataset.conciergeOpen = "true";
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

async function sendIntent(intent) {
  if (!intent || busy || form.hidden) return;
  const source = document.activeElement;
  if (handoff === "offline" && lastIntent && lastIntent !== intent && !unsentDrafts.includes(lastIntent)) {
    unsentDrafts = [...unsentDrafts.slice(-4), lastIntent];
  }
  lastIntent = intent;
  input.value = "";
  const outgoing = [...messages, { role: "user", content: lastIntent }];
  busy = true;
  handoff = "";
  copyResult = "";
  render();
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({ messages: outgoing, page, lang: lang() })
    });
    const data = await response.json();
    if (response.ok && data.ok && typeof data.reply === "string") {
      messages = [...outgoing, { role: "assistant", content: data.reply }];
      lastIntent = "";
      remaining = Number.isInteger(data.remaining) ? data.remaining : data.limitReached ? 0 : remaining - 1;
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
    if (!panel.hidden && (document.activeElement === source || document.activeElement === document.body)) {
      const target = handoff === "offline" ? retry : handoff ? mailto : input;
      target.focus({ preventScroll: true });
    }
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendIntent(input.value.trim());
});
retry.addEventListener("click", () => sendIntent(lastIntent));
copyEmail.addEventListener("click", async () => {
  copyResult = await copyText(lastIntent) ? "assistant.questionCopied" : "assistant.questionCopyError";
  copyFeedback.textContent = t(copyResult);
});

document.addEventListener("dh:language", render);
ready.then(() => {
  render();
  widget.classList.add("concierge-ready");
});
setTimeout(() => {
  if (panel.hidden && !session("dh_concierge_greeted") && !messages.length && !lastIntent) {
    bubble.hidden = false;
    document.body.dataset.greetingOpen = "true";
  }
}, 4500);
