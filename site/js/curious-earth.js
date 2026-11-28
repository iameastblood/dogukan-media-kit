import { $, ready, metrics, t, element, count, number, timestamp, motion, status, clip, logo, youtubeId, youtubePoster, videoStats, videoButton, playIcon, growthChart } from "/js/shared.js";

let snapshot;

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
  const formatText = t(item.format === "shorts" ? "ui.shorts" : "ui.longform");
  format.append(logo("youtube"), [formatText, duration(item.duration_sec)].filter(Boolean).join(" · "));
  poster.append(clip(item.thumbnail_url, youtubePoster(item.id)), format, playIcon());
  const meta = element("span", "film-meta");
  meta.append(element("span", "card-title", title), videoStats(item));
  button.append(poster, meta);
  return button;
}

function renderChart() {
  if (snapshot) growthChart("#studio-chart", snapshot.data?.youtube?.curious_earth1?.daily_30d);
}

function render() {
  if (!snapshot) return;
  const { data, cached } = snapshot;
  const channel = data?.youtube?.curious_earth1;
  count("#subscribers", channel?.subscribers);
  count("#views", channel?.total_views);
  count("#video-count", channel?.videos);
  timestamp("#data-stamp", channel?.fetched_at, cached);
  timestamp("#video-stamp", channel?.top_videos?.fetched_at, cached);
  const deltas = [[channel?.views_30d, "ui.views"], [channel?.subs_gained_30d, "ui.subscribers"]]
    .filter(([value]) => Number.isFinite(value))
    .map(([value, key]) => (value > 0 ? "+" : "") + number(value) + " " + t(key));
  const summary = $("#studio-summary");
  if (summary) summary.textContent = deltas.length ? t("ui.last30") + " · " + deltas.join(" · ") : "";
  const items = (channel?.top_videos?.items || []).filter((item) => youtubeId(item.id) && item.title);
  const grid = $("#films");
  grid?.replaceChildren(...items.map(film));
  if (grid) motion(grid);
  status("#films-status", !data ? "ui.unavailable" : items.length ? "" : "ui.empty");
  renderChart();
}

document.addEventListener("dh:language", render);
document.addEventListener("dh:theme", renderChart);
window.addEventListener("load", renderChart, { once: true });
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
