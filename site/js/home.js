import { $, $$, ready, metrics, t, localized, element, number, lang, count, timestamp, motion, logo, platformName, externalLink, clip, youtubeId, youtubePoster, videoStats, videoButton, playIcon, status, liveYoutube, openVideo } from "/js/shared.js";

let snapshot;
let youtube;
let tweetFeed;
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

function renderTweets() {
  const target = $("#tweets");
  const items = (Array.isArray(tweetFeed?.items) ? tweetFeed.items : []).filter((item) =>
    /^\/assets\/tweets\/tweet-[1-3]\.webp$/.test(item?.image || "")
    && /^https:\/\/(?:www\.)?x\.com\/eastblood_tr\/status\/\d+\/?$/i.test(item.url || ""));
  const date = new Intl.DateTimeFormat(lang(), { dateStyle: "medium", timeZone: "UTC" });
  const cards = items.slice(0, 3).map((item, index) => {
    const card = externalLink(item.url, "panel tweet");
    card.dataset.reveal = "";
    card.style.setProperty("--delay", index * 80 + "ms");
    const image = element("img");
    image.src = item.image + "?v=" + encodeURIComponent(tweetFeed.updated_at || item.id || "");
    image.alt = typeof item.text === "string" ? item.text.replaceAll("\u2014", " - ") : t("home.tweetOpen");
    image.loading = "lazy";
    image.decoding = "async";
    image.width = 1200;
    image.height = 1078;
    const media = element("span", "tweet-media");
    media.append(image);
    const meta = element("span", "tweet-meta mono");
    const published = item.date || item.created_at;
    if (Number.isFinite(Date.parse(published))) {
      const time = element("time", "", date.format(new Date(published)));
      time.dateTime = published;
      meta.append(time);
    }
    meta.append(element("span", "tweet-open", "X ↗"));
    card.append(media, meta);
    image.addEventListener("error", () => {
      media.replaceChildren(element("span", "tweet-fallback", t("home.tweetOpen")));
    }, { once: true });
    return card;
  });
  target.classList.toggle("tweet-strip", Boolean(cards.length));
  target.replaceChildren(...(cards.length ? cards : [
    externalLink("https://x.com/eastblood_tr", "tweet-status mono", t("home.tweetStatus"))
  ]));
  motion(target);
}

function renderTotals() {
  const data = snapshot?.data;
  const base = data?.youtube || {};
  const live = youtube?.channels || {};
  const channels = { ...base, ...live };
  const totals = Object.values(channels).map((channel) => channel.total_views).filter(Number.isFinite);
  const enPrevious = data?.summary?.youtube_en_followers ?? base.iamdogukanhakan?.subscribers;
  const audience = data?.summary?.combined_followers;
  const change = Number.isFinite(enPrevious) && live.iamdogukanhakan ? live.iamdogukanhakan.subscribers - enPrevious : 0;
  const followers = Number.isFinite(audience) ? audience + change : undefined;
  count("#network", followers, false, Boolean(youtube));
  count("#portrait-audience", followers, true, Boolean(youtube));
  count("#network-peak", data?.peak_benchmarks?.network_monthly_peak, true);
  count("#lifetime", totals.length ? totals.reduce((sum, value) => sum + value, 0) : undefined, false, Boolean(youtube));
  timestamp("#data-stamp", data?.generated_at, snapshot?.cached);
}

function metric(value, key, compact = false) {
  return Number.isSafeInteger(value) && value >= 0 ? t(key, { count: number(value, compact) }) : "";
}

function renderMetricList(list, values) {
  const labels = values.filter(Boolean);
  list.replaceChildren(...labels.map((label) => element("li", "", label)));
  return labels.length > 0;
}

function renderStudio() {
  const data = snapshot?.data;
  const studio = data?.studio_ecosystem;
  const channel = data?.youtube?.curious_earth1;
  const live = youtube?.channels.curious_earth1;
  const documentaries = metric(studio?.curious_earth_documentaries, "ecosystem.documentaries");
  const dubbing = metric(studio?.curious_earth_dubbing_languages, "ecosystem.dubbing");
  const stats = $("#flagship-stats");
  stats.parentElement.hidden = !renderMetricList(stats, [
    metric(live?.subscribers ?? channel?.subscribers, "flagship.subscribers", true),
    metric(live?.total_views ?? channel?.total_views, "flagship.views", true),
    documentaries,
    dubbing
  ]);
  $("#flagship-live").hidden = !live;

  for (const [selector, values] of [
    ["#ecosystem-network", [
      metric(studio?.short_form_videos, "ecosystem.shorts"),
      metric(studio?.instagram_posts, "ecosystem.posts")
    ]],
    ["#ecosystem-dubbing", [documentaries, dubbing]]
  ]) {
    const node = $(selector);
    const copy = values.filter(Boolean).join(" · ");
    node.textContent = copy || (snapshot ? t("ui.unavailable") : "");
    node.hidden = !node.textContent;
  }

  const telemetry = $("#studio-telemetry");
  telemetry.hidden = !renderMetricList(telemetry, [
    dubbing,
    metric(studio?.automation_scripts_min, "ecosystem.scripts"),
    metric(studio?.active_ai_workflows, "ecosystem.workflows")
  ]);
}

const flagshipButton = $("#home-watch-flagship");
flagshipButton.addEventListener("click", () => {
  const top = snapshot?.data?.youtube?.curious_earth1?.top_documentaries?.items?.[0];
  const item = youtubeId(top?.id) ? top : {
    id: "tM1FleAUMm8",
    url: "https://www.youtube.com/watch?v=tM1FleAUMm8"
  };
  openVideo(item, "youtube", localized(item.title_i18n) || item.title || "Curious Earth", flagshipButton);
});

$("#home-closing-chat").addEventListener("click", () => window.openConcierge());

const decisions = [
  { key: "wave", id: "tM1FleAUMm8", correct: 1 },
  { key: "yurt", id: "HKKlXUHMMWc", correct: 2 },
  { key: "platform", id: "_DS1kw3ZvB4", correct: 0 }
];
const tabs = $("#decision-tabs");
const decisionPanel = $("#decision-content");
let activeCase = 0;
const answers = new Map();
const tabButtons = decisions.map(({ key }, index) => {
  const node = element("button");
  node.type = "button";
  node.id = "decision-tab-" + key;
  node.setAttribute("role", "tab");
  node.setAttribute("aria-controls", decisionPanel.id);
  node.addEventListener("click", () => activateCase(index));
  tabs.append(node);
  return node;
});

function activateCase(index) {
  activeCase = index;
  renderDecision();
  tabButtons[index].focus();
}
tabs.addEventListener("keydown", (event) => {
  const offsets = { ArrowLeft: -1, ArrowRight: 1 };
  if (!Object.hasOwn(offsets, event.key) && event.key !== "Home" && event.key !== "End") return;
  event.preventDefault();
  const last = decisions.length - 1;
  activateCase(event.key === "Home" ? 0 : event.key === "End" ? last : (activeCase + offsets[event.key] + decisions.length) % decisions.length);
});

function renderDecision() {
  for (const [index, button] of tabButtons.entries()) {
    button.textContent = t("decision." + decisions[index].key + "Tab");
    button.tabIndex = index === activeCase ? 0 : -1;
    button.setAttribute("aria-selected", String(index === activeCase));
  }
  const { key, id, correct } = decisions[activeCase];
  const prefix = "decision." + key;
  const selected = answers.get(key);
  const title = t(prefix + "Title");
  const item = snapshot?.data?.youtube?.curious_earth1?.top_documentaries?.items?.find((entry) => entry.id === id)
    || { id, url: "https://www.youtube.com/watch?v=" + id };
  const info = element("div", "decision-question");
  info.append(element("h3", "", title), element("p", "muted", t(prefix + "Question")));
  const options = element("div", "decision-options");
  for (const index of [0, 1, 2]) {
    const option = element("button", "button", t(prefix + "Option" + (index + 1)));
    option.type = "button";
    option.setAttribute("aria-pressed", String(index === selected));
    if (selected !== undefined && index === correct) option.classList.add("is-right");
    if (selected === index && index !== correct) option.classList.add("is-wrong");
    option.addEventListener("click", () => {
      answers.set(key, index);
      renderDecision();
      $(".decision-options", decisionPanel).children[index].focus();
    });
    options.append(option);
  }
  info.append(options);
  const detail = element("div", "decision-detail");
  const preview = element("div", "decision-preview");
  const photo = clip(item.thumbnail_url || youtubePoster(id), youtubePoster(id));
  photo.addEventListener("error", () => {
    if (!photo.hidden) return;
    preview.hidden = true;
    detail.classList.add("no-preview");
  });
  preview.append(photo);
  detail.append(info, preview);
  decisionPanel.setAttribute("aria-labelledby", tabButtons[activeCase].id);
  decisionPanel.replaceChildren(detail);
  if (selected === undefined) return;
  const result = element("div", "decision-reveal");
  result.setAttribute("aria-live", "polite");
  const opener = element("button", "button primary", t("decision.watch"));
  opener.type = "button";
  opener.addEventListener("click", () => openVideo(item, "youtube", title, opener));
  result.append(element("strong", "", t(selected === correct ? "decision.right" : "decision.wrong")),
    element("p", "", t(prefix + "Explain")), opener);
  decisionPanel.append(result);
}

const systemsToggle = $("#systems-toggle");
const systemsDrawer = $("#systems-drawer");
systemsToggle.addEventListener("click", () => {
  const open = systemsToggle.getAttribute("aria-expanded") === "false";
  systemsToggle.setAttribute("aria-expanded", String(open));
  systemsDrawer.inert = !open;
  systemsDrawer.classList.toggle("is-open", open);
});

function render() {
  if (!snapshot) return;
  const { data } = snapshot;
  const projects = data?.ai_builder?.projects || [];
  renderTotals();
  count("#systems", data ? projects.filter((item) => item.status === "active").length : undefined);
  renderReels();
  if (!data) return;
  socialStrip(data);
  const grid = $("#projects");
  grid.replaceChildren(...projects.slice(0, 6).map((project, index) => {
    const card = projectCard(project);
    card.style.setProperty("--system-delay", index * 55 + "ms");
    return card;
  }));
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

document.addEventListener("dh:language", () => {
  render();
  renderStudio();
  renderDecision();
  renderTweets();
});
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
  renderStudio();
});
Promise.all([ready, liveYoutube()]).then(([, result]) => {
  youtube = result;
  if (youtube) {
    renderTotals();
    renderStudio();
  }
});
const tweets = fetch("/tweets_feed.json", { cache: "no-cache" })
  .then((response) => response.ok ? response.json() : null).catch(() => null);
Promise.all([ready, tweets]).then(([, result]) => {
  tweetFeed = result;
  renderTweets();
});
