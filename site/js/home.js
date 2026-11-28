import { $, $$, ready, metrics, t, localized, element, number, lang, count, timestamp, motion, logo, platformName, externalLink, clip, youtubeId, youtubePoster, videoStats, videoButton, playIcon, status } from "/js/shared.js";

let snapshot;
let filter = "all";
let sort = "views";
const pageSize = 10;
let limit = pageSize;

function reel(item) {
  const title = t("post." + item.shortcode, {}, localized(item.title_i18n) || item.title);
  const button = videoButton(item, item.platform, title, "reel-card");
  const top = element("span", "card-top");
  top.append(logo(item.platform), element("span", "handle", item.handle), element("span", "locale", item.lang.toUpperCase()));
  const bottom = element("span", "card-bottom");
  bottom.append(element("span", "card-title", title), videoStats(item));
  const reserve = item.platform === "youtube" ? youtubePoster(item.id) : "";
  button.append(clip(item.poster || item.thumbnail_url, reserve), top, playIcon(), bottom);
  return button;
}

function renderReels() {
  const grid = $("#reels");
  if (!grid || !snapshot) return;
  const { data, cached } = snapshot;
  if (!data) {
    status("#reel-status", "ui.unavailable");
    return;
  }
  const instagram = (data.instagram_top_posts?.items || []).filter((item) => item.poster && item.lang).map((item) => ({ ...item, platform: "instagram" }));
  const youtube = Object.values(data.youtube || {}).flatMap((channel) => (channel.top_videos?.items || [])
    .filter((item) => youtubeId(item.id))
    .map((item) => ({ ...item, platform: "youtube", lang: item.lang || channel.lang || "en", handle: channel.handle })));
  const views = (item) => Number.isFinite(item.view_count) ? item.view_count : -1;
  const likes = (item) => Number.isFinite(item.like_count) ? item.like_count : -1;
  const filtered = [...instagram, ...youtube].filter((item) => filter === "all" || item.platform === filter || item.lang === filter);
  filtered.sort((a, b) => sort === "views"
    ? views(b) - views(a) || likes(b) - likes(a)
    : likes(b) - likes(a) || views(b) - views(a));
  grid.replaceChildren(...filtered.slice(0, limit).map(reel));
  const more = $("#more-videos");
  if (more) more.hidden = filtered.length <= limit;
  status("#reel-status", filtered.length ? "" : "ui.empty");
  const dates = [data.instagram_top_posts?.fetched_at, ...Object.values(data.youtube || {}).map((channel) => channel.top_videos?.fetched_at)].filter(Boolean);
  timestamp("#video-stamp", dates.sort().at(-1), cached);
  motion(grid);
}

function socialStrip(data) {
  const target = $("#hero-social");
  if (!target) return;
  const channels = data.social?.channels || [];
  const links = ["instagram", "youtube", "x", "tiktok", "threads", "github"].flatMap((platform) => {
    const channel = channels.find((entry) => entry.platform === platform && entry.handle === "@iamdogukanhakan")
      || channels.find((entry) => entry.platform === platform && entry.status === "active");
    const label = platformName(platform) + " · " + (channel?.handle || "");
    const link = externalLink(channel?.url, "");
    if (!link) return [];
    link.title = label;
    link.setAttribute("aria-label", label);
    link.append(logo(platform));
    return [link];
  });
  target.replaceChildren(...links);
}

function projectCard(project) {
  const card = element("article", "panel project");
  card.dataset.reveal = "";
  card.dataset.tilt = "";
  const meta = [project.status === "active" ? t("ui.active") : project.status];
  if (project.visibility === "internal") meta.push(t("ui.internal"));
  card.append(element("p", "stamp", meta.join(" · ")), element("h3", "", project.name),
    element("p", "", t("project." + project.id, {}, localized(project.summary_i18n))));
  const link = project.visibility === "public" ? externalLink(project.url, "") : null;
  if (link) {
    link.append(logo("github"), element("span", "", t("ui.source")));
    card.append(link);
  }
  const tags = element("ul", "tags");
  for (const tag of project.tags || []) tags.append(element("li", "", tag));
  if (tags.childElementCount) card.append(tags);
  return card;
}

function renderTweets(feed) {
  const target = $("#tweets");
  if (!target) return;
  const items = (Array.isArray(feed?.items) ? feed.items : []).filter((item) =>
    typeof item?.text === "string" && item.text.trim() && /^https:\/\/(?:www\.)?x\.com\/eastblood_tr\/status\/\d+\/?$/i.test(item.url));
  items.sort((a, b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0));
  const date = new Intl.DateTimeFormat(lang(), { dateStyle: "medium", timeZone: "UTC" });
  const cards = items.slice(0, 3).map((item) => {
    const card = element("article", "panel tweet");
    const link = externalLink(item.url, "tweet-link", t("home.tweetOpen"));
    const meta = element("div", "tweet-meta mono");
    if (Number.isFinite(Date.parse(item.created_at))) {
      const time = element("time", "", date.format(new Date(item.created_at)));
      time.dateTime = item.created_at;
      meta.append(time);
    }
    const stats = [[item.likes, "ui.likes"], [item.retweets, "home.retweets"]]
      .filter(([value]) => Number.isFinite(value)).map(([value, key]) => number(value) + " " + t(key));
    if (stats.length) meta.append(element("span", "", stats.join(" · ")));
    card.append(element("p", "", item.text), meta, link);
    return card;
  });
  target.classList.toggle("tweet-strip", Boolean(cards.length));
  target.replaceChildren(...(cards.length ? cards : [
    externalLink("https://x.com/eastblood_tr", "tweet-status mono", t("home.tweetStatus"))
  ]));
}

function render() {
  if (!snapshot) return;
  const { data, cached } = snapshot;
  const projects = data?.ai_builder?.projects || [];
  const channels = Object.values(data?.youtube || {});
  const lifetime = channels.map((channel) => channel.total_views).filter(Number.isFinite);
  count("#network", data?.summary?.combined_followers);
  count("#portrait-audience", data?.summary?.combined_followers, true);
  count("#network-peak", data?.peak_benchmarks?.network_monthly_peak, true);
  count("#lifetime", lifetime.length ? lifetime.reduce((sum, value) => sum + value, 0) : undefined);
  count("#systems", data ? projects.filter((item) => item.status === "active").length : undefined);
  timestamp("#data-stamp", data?.generated_at, cached);
  renderReels();
  renderTweets(data?.x_tweets);
  if (!data) return;
  socialStrip(data);
  const grid = $("#projects");
  grid?.replaceChildren(...projects.map(projectCard));
  if (grid) motion(grid);
}

$("#video-filters")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  filter = button.dataset.filter;
  limit = pageSize;
  $$("[data-filter]").forEach((entry) => entry.setAttribute("aria-pressed", String(entry === button)));
  renderReels();
});

$("#video-sort")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-sort]");
  if (!button) return;
  sort = button.dataset.sort;
  limit = pageSize;
  $$("[data-sort]").forEach((entry) => entry.setAttribute("aria-pressed", String(entry === button)));
  renderReels();
});

$("#more-videos")?.addEventListener("click", () => {
  const next = limit;
  limit += pageSize;
  renderReels();
  $("#reels")?.children[next]?.focus();
});

document.addEventListener("dh:language", render);
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
