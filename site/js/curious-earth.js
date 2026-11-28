import { $, $$, lang, ready, metrics, t, element, count, number, timestamp, motion, status, clip, logo, youtubeId, youtubePoster, videoStats, videoButton, playIcon, chart, colors, liveYoutube } from "/js/shared.js";

let snapshot;
let youtube;
let days = 30;
const dayMs = 86_400_000;

function duration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60];
  return (parts[0] ? parts : parts.slice(1)).map((value, index) => index ? String(value).padStart(2, "0") : value).join(":");
}

function film(item) {
  const title = item.title;
  const button = videoButton(item, "youtube", title, "film-card");
  const poster = element("span", "film-cover");
  const format = element("span", "film-format");
  const formatText = t("ui.longform");
  format.append(logo("youtube"), [formatText, duration(item.duration_sec)].filter(Boolean).join(" · "));
  poster.append(clip(item.thumbnail_url, youtubePoster(item.id)), format, playIcon());
  const meta = element("span", "film-meta");
  meta.append(element("span", "card-title", title), videoStats(item));
  button.append(poster, meta);
  return button;
}

function renderChart() {
  if (!snapshot) return;
  const channel = snapshot.data?.youtube?.curious_earth1;
  const history = channel?.daily_history?.length ? channel.daily_history : channel?.daily_30d || [];
  const points = history.filter((point) => /^\d{4}-\d{2}-\d{2}$/.test(point.date) &&
    Number.isFinite(Date.parse(point.date)) && (Number.isFinite(point.views) || Number.isFinite(point.subscribers)))
    .sort((a, b) => a.date.localeCompare(b.date));
  const start = Date.parse(points[0]?.date);
  const end = Date.parse(points.at(-1)?.date);
  const cutoff = end - (days - 1) * dayMs;
  const selected = points.filter((point) => Date.parse(point.date) >= cutoff);
  const hasEstimatedSubs = selected.some((point) => point.subscribers_estimated === true);
  const caption = $("#studio-tracking");
  const notes = [];
  if (start > cutoff) {
    notes.push(t("studio.tracking", {
      date: new Intl.DateTimeFormat(lang(), { dateStyle: "medium", timeZone: "UTC" }).format(start)
    }));
  }
  if (hasEstimatedSubs) {
    const estNote = {
      en: "Early subscriber points before live daily API tracking are interpolated (*).",
      de: "Frühe Abonnentenpunkte vor dem täglichen API-Tracking sind interpoliert (*).",
      es: "Los puntos iniciales de suscriptores antes del registro diario por API son estimados (*).",
      tr: "Günlük canlı API takibi öncesindeki ilk abone noktaları tahmini eğridir (*)."
    }[lang()] || "Early subscriber points are interpolated (*).";
    notes.push(estNote);
  }
  caption.hidden = notes.length === 0;
  caption.textContent = notes.join(" · ");
  const dates = new Intl.DateTimeFormat(lang(), { month: "short", day: "numeric", timeZone: "UTC" });
  const palette = colors();
  const axisColors = { views: "#FF5A36", subscribers: "#5CC8FF" };
  const keys = { views: "ui.views", subscribers: "ui.subscribers" };
  const axes = {};
  const datasets = Object.entries(axisColors).map(([field, color], index) => {
    const label = t(keys[field]) + (field === "subscribers" && hasEstimatedSubs ? " (*)" : "");
    const readableColor = document.documentElement.dataset.theme === "light" ? (index ? palette.ice : palette.ember) : color;
    axes[field] = {
      type: "linear", position: index ? "right" : "left",
      title: { display: true, text: label, color: readableColor },
      ticks: { color: readableColor, maxTicksLimit: 5, callback: (value) => number(value, true) },
      grid: index ? { drawOnChartArea: false } : { color: palette.line }
    };
    return {
      label, yAxisID: field, borderColor: color, backgroundColor: color, pointRadius: selected.length > 60 ? 0 : 2,
      borderDash: field === "subscribers" && hasEstimatedSubs ? [4, 3] : [],
      data: selected.map((point) => Number.isFinite(point[field]) ? point[field] : null)
    };
  });
  chart("#studio-chart", "line", selected.map((point) => dates.format(new Date(point.date))), datasets, {
    column: t("ui.date"), axes
  });
}

function renderTotals() {
  const channel = snapshot?.data?.youtube?.curious_earth1;
  const fresh = youtube?.channels.curious_earth1;
  const totals = fresh || channel;
  count("#subscribers", totals?.subscribers, false, Boolean(fresh));
  count("#views", totals?.total_views, false, Boolean(fresh));
  count("#video-count", totals?.videos, false, Boolean(fresh));
  timestamp("#data-stamp", fresh ? youtube.fetched_at : channel?.fetched_at, snapshot?.cached, Boolean(fresh));
}

function render() {
  if (!snapshot) return;
  const { data, cached } = snapshot;
  const channel = data?.youtube?.curious_earth1;
  renderTotals();
  const deltas = [[channel?.views_30d, "ui.views"], [channel?.subs_gained_30d, "ui.subscribers"]]
    .filter(([value]) => Number.isFinite(value))
    .map(([value, key]) => (value > 0 ? "+" : "") + number(value) + " " + t(key));
  const summary = $("#studio-summary");
  if (summary) summary.textContent = deltas.length ? t("ui.last30") + " · " + deltas.join(" · ") : "";
  const valid = (item) => youtubeId(item.id) && item.title;
  const documentaries = (channel?.top_documentaries?.items || []).filter((item) => valid(item) && item.format === "longform");
  const reserve = (channel?.top_videos?.items || []).filter((item) => item.format === "longform" && valid(item));
  const items = (documentaries.length ? documentaries : reserve).slice(0, 9);
  timestamp("#video-stamp", documentaries.length ? channel.top_documentaries.fetched_at : channel?.top_videos?.fetched_at, cached);
  const grid = $("#films");
  grid?.replaceChildren(...items.map(film));
  if (grid) motion(grid);
  status("#films-status", !data ? "ui.unavailable" : items.length ? "" : "ui.empty");
  renderChart();
}

$("#studio-window").addEventListener("click", (event) => {
  const button = event.target.closest("[data-days]");
  if (!button) return;
  days = Number(button.dataset.days);
  $$("#studio-window [data-days]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  renderChart();
});
$("#studio-chat").addEventListener("click", () => window.openConcierge(t("studio.matchPrompt")));

document.addEventListener("dh:language", render);
document.addEventListener("dh:theme", renderChart);
document.addEventListener("dh:charts", renderChart);
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
Promise.all([ready, liveYoutube()]).then(([, result]) => {
  youtube = result;
  if (youtube) renderTotals();
});

const suggestion = $("#suggest-form");
const submit = $("button[type=submit]", suggestion);
const result = $("#suggest-result");
const message = $("#suggest-status");
const reset = $("#suggest-reset");
const fallback = $("#suggest-fallback");
let sending = false;
let outcome = "";
function readIdea() {
  return Object.fromEntries([...new FormData(suggestion)].map(([key, value]) => [key, key === "website" ? value : value.trim()]));
}

function renderSuggestion() {
  const category = suggestion.elements.category.value;
  $("#suggest-hint").textContent = t("suggest.hint." + category);
  $("#suggest-submit").textContent = t(sending ? "suggest.sending" : "suggest.send");
  submit.disabled = sending;
  suggestion.setAttribute("aria-busy", String(sending));
  for (const field of $$("input, textarea", suggestion)) {
    if (field.type === "radio") field.disabled = sending;
    else field.readOnly = sending;
  }
  const accepted = outcome === "received" || outcome === "duplicate";
  suggestion.hidden = accepted;
  result.hidden = !outcome;
  result.classList.toggle("is-success", accepted);
  message.textContent = outcome ? t("suggest." + outcome) : "";
  reset.hidden = !accepted;
  fallback.hidden = !outcome || accepted || outcome === "invalid";
  if (!fallback.hidden) {
    const { title, details, category: type, name, email } = readIdea();
    const text = [details, t("suggest.category") + ": " + t("suggest." + type), name, email].filter(Boolean).join("\r\n");
    const subject = t("suggest.heading") + " · " + title.replace(/[\r\n]/g, " ");
    fallback.href = "mailto:collabs@dogukanhakan.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
  }
}

suggestion.addEventListener("change", renderSuggestion);
suggestion.addEventListener("input", () => {
  if (!fallback.hidden) renderSuggestion();
});
suggestion.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending) return;
  const idea = readIdea();
  if (!idea.website && (idea.title.length < 5 || idea.details.length < 15)) {
    outcome = "invalid";
    renderSuggestion();
    suggestion.elements[idea.title.length < 5 ? "title" : "details"].focus();
    return;
  }
  sending = true;
  outcome = "";
  renderSuggestion();
  try {
    const response = await fetch("/api/suggest-doc", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...idea, lang: lang() }), signal: AbortSignal.timeout(12_000)
    });
    const data = await response.json();
    outcome = response.ok && data.ok ? (data.duplicate ? "duplicate" : "received")
      : response.status === 429 ? "limited" : response.status === 400 ? "invalid" : "offline";
  } catch {
    outcome = "offline";
  } finally {
    sending = false;
    renderSuggestion();
    if (!reset.hidden) reset.focus({ preventScroll: true });
  }
});
reset.addEventListener("click", () => {
  suggestion.reset();
  outcome = "";
  renderSuggestion();
  suggestion.elements.title.focus();
});
document.addEventListener("dh:language", renderSuggestion);
ready.then(renderSuggestion);
