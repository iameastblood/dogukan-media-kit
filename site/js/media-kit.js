import { $, $$, ready, metrics, t, localized, element, count, number, timestamp, motion, logo, platformName, externalLink, chart, colors, growthChart, liveYoutube, lang, copyText } from "/js/shared.js";
import { getPricing } from "/js/pricing.js";

const markets = [
  { code: "de", handle: "weltgeistdogukan", peak: "de_monthly_peak" },
  { code: "en", handle: "iamdogukanhakan", peak: "en_combined_peak", extra: "youtube" },
  { code: "es", handle: "destellodogukan", peak: "es_combined_peak", extra: "tiktok" },
  { code: "tr", handle: "bendogukanhakan" }
];
const activeMarkets = markets.slice(0, 3);
let snapshot;
let youtube;
let market = "de";

function summaryLine(value, label) {
  if (!Number.isFinite(value)) return null;
  const row = element("p");
  row.append(element("strong", "", number(value)), " · " + t(label));
  return row;
}

function marketCard(entry, data) {
  const soon = entry.code === "tr";
  const card = element("article", "panel market" + (soon ? " market-soon" : ""));
  card.dataset.reveal = "";
  if (!soon) card.dataset.tilt = "";
  card.append(element("p", "market-code", entry.code.toUpperCase()), element("h3", "", t("market." + entry.code)));
  const channels = element("div", "market-channels");
  const registered = data?.social?.channels || [];
  const ig = data?.instagram?.[entry.handle];
  const en = youtube?.channels.iamdogukanhakan || data?.youtube?.iamdogukanhakan;
  const es = data?.tiktok?.destellodogukan;
  for (const [platform, total] of [["instagram", ig?.takipci], [entry.extra, entry.extra === "youtube" ? en?.subscribers : es?.takipci]]) {
    if (!platform) continue;
    const account = registered.find((channel) => channel.platform === platform && channel.handle === "@" + entry.handle);
    const link = !soon && externalLink(account?.url, "market-channel");
    const row = link || element("div", "market-channel");
    const descriptor = element("span");
    descriptor.append(element("small", "", platformName(platform) + (Number.isFinite(total) ? " · " + number(total) + " " + t(platform === "youtube" ? "ui.subscribers" : "ui.followers") : "")), element("span", "", "@" + entry.handle));
    row.append(logo(platform), descriptor);
    channels.append(row);
  }
  card.append(channels);
  if (soon) {
    channels.setAttribute("aria-hidden", "true");
    card.append(element("span", "status", t("ui.soon")), element("p", "muted", t("kit.marketSoon")));
  } else {
    const figures = element("div", "market-data");
    const rows = [summaryLine(ig?.icerik_goruntulenme_30g, "kit.igViews")];
    if (entry.extra === "tiktok") rows.push(summaryLine(es?.goruntulenme_dalga, "kit.campaign"));
    if (entry.extra === "youtube") rows.push(summaryLine(en?.total_views, "home.yt"));
    figures.append(...rows.filter(Boolean));
    if (figures.childElementCount) card.append(figures);
  }
  return card;
}

function decorateReference(item) {
  const link = externalLink(item.url, "panel");
  if (!link) return null;
  const post = (snapshot.data.instagram_top_posts?.items || []).find((candidate) => candidate.url === item.url);
  const fallback = t("post." + post?.shortcode, {}, localized(item.title));
  const title = t("example." + item.id, {}, fallback);
  const copy = t("example.copy." + item.id, {}, localized(item.summary));
  link.append(element("h3", "", title));
  if (copy) link.append(element("p", "", copy));
  const fmt = item.format?.startsWith("Instagram") ? logo("instagram") : null;
  if (fmt) {
    const platform = element("span", "reference-platform");
    platform.append(fmt, element("span", "", "Instagram · " + t(item.format.includes("Carousel") ? "ui.carousel" : "ui.reel")));
    link.append(platform);
  }
  if (post) {
    const stats = [[post.view_count, "ui.views"], [post.like_count, "ui.likes"], [post.comment_count, "ui.comments"]]
      .filter(([value]) => Number.isFinite(value))
      .map(([value, key]) => number(value) + " " + t(key));
    if (stats.length) link.append(element("p", "mono muted", stats.join(" · ")));
  } else if (item.metric_badge) {
    link.append(element("p", "mono muted", t("example.metric." + item.id, {}, item.metric_badge)));
  }
  return link;
}

function renderReferences() {
  const details = $("#references");
  if (!details) return;
  const items = Object.values(snapshot.data?.examples || {}).flat().map(decorateReference).filter(Boolean);
  details.hidden = !items.length;
  $(".reference-grid", details)?.replaceChildren(...items);
}

function series(label, data, backgroundColor) {
  return { label: t(label), data, backgroundColor, borderRadius: 3, maxBarThickness: 40 };
}

function renderReach(data) {
  const dates = data?.peak_benchmarks;
  const live = activeMarkets.map((entry) => {
    const ig = data?.instagram?.[entry.handle]?.icerik_goruntulenme_30g;
    if (!Number.isFinite(ig)) return null;
    const yt = entry.extra === "youtube" ? data?.youtube?.iamdogukanhakan?.views_30d : null;
    return ig + (Number.isFinite(yt) ? yt : 0);
  });
  const palette = colors();
  chart("#reach-chart", "bar", activeMarkets.map(({ code }) => code.toUpperCase()), [
    series("kit.peak", activeMarkets.map((entry) => dates?.[entry.peak] ?? null), palette.ember),
    series("kit.current", live, palette.ice)
  ], { column: t("kit.markets") });
}

function percentage(value) {
  return number(value) + "%";
}

function geographyRows(demo) {
  const metrics = [["dach_total", "kit.dach"], ["anglo_total", "kit.anglo"], ["fyp_organic", "kit.fyp"]]
    .flatMap(([field, key]) => Number.isFinite(demo[field]) ? [[t(key), demo[field]]] : []);
  const places = (demo.countries || demo.regions || []).map((place) => [t("country." + place.code, {}, localized(place.name)), place.pct]);
  return [...metrics, ...places].flatMap(([label, value]) => {
    if (!Number.isFinite(value)) return [];
    const row = element("div", "metric-row");
    row.append(element("span", "", label), element("strong", "", percentage(value)));
    const track = element("div", "metric-track");
    track.setAttribute("aria-hidden", "true");
    const bar = element("span");
    bar.style.width = Math.min(100, Math.max(0, value)) + "%";
    track.append(bar);
    return [row, track];
  });
}

function renderDemo(data) {
  const demo = data?.demographics?.[market] || {};
  const minimum = data?.demographics?.network_summary?.age_25_plus_min;
  const badge = $("#adult-share");
  if (badge) {
    badge.textContent = Number.isFinite(minimum) ? percentage(minimum) + "+" : "";
    badge.parentElement.hidden = !Number.isFinite(minimum);
  }
  $("#geography")?.replaceChildren(...geographyRows(demo));
  const fields = [["age_25_plus", "kit.age25"], ["age_25_54", "kit.ageCore"], ["gender_female", "kit.women"], ["gender_male", "kit.men"]]
    .filter(([field]) => Number.isFinite(demo[field]));
  const palette = colors();
  chart("#demo-chart", "bar", fields.map(([, label]) => t(label)), [{
    ...series("kit.demographics", fields.map(([field]) => demo[field]), [palette.ember, palette.ember, palette.ice, palette.ice]),
    maxBarThickness: 44
  }], { percent: true, column: t("kit.demographics") });
}

function renderCharts() {
  if (!snapshot) return;
  const { data } = snapshot;
  renderReach(data);
  renderDemo(data);
  growthChart("#yt-chart", data?.youtube?.iamdogukanhakan?.daily_30d);
}

function render() {
  if (!snapshot) return;
  const { data, cached } = snapshot;
  const baseEn = data?.youtube?.iamdogukanhakan;
  const liveEn = youtube?.channels.iamdogukanhakan;
  const baseline = data?.summary?.youtube_en_followers ?? baseEn?.subscribers;
  const audience = data?.summary?.combined_followers;
  const delta = liveEn && Number.isFinite(baseline) ? liveEn.subscribers - baseline : 0;
  count("#network", Number.isFinite(audience) ? audience + delta : undefined, false, Boolean(liveEn));
  count("#network-peak", data?.peak_benchmarks?.network_monthly_peak, true);
  const footprint = data?.summary?.multi_platform_footprint;
  const viewDelta = Object.entries(youtube?.channels || {}).reduce((sum, [handle, fresh]) => {
    const previous = data?.youtube?.[handle]?.total_views;
    return Number.isFinite(previous) ? sum + fresh.total_views - previous : sum;
  }, 0);
  count("#footprint", Number.isFinite(footprint) ? footprint + viewDelta : undefined, true, Boolean(youtube));
  timestamp("#data-stamp", data?.generated_at, cached);
  const grid = $("#markets");
  grid?.replaceChildren(...markets.map((entry) => marketCard(entry, data)));
  if (grid) motion(grid);
  renderReferences();
  const yt = liveEn ? { ...baseEn, ...liveEn, fetched_at: youtube.fetched_at } : baseEn;
  timestamp("#yt-stamp", yt?.fetched_at, cached, Boolean(liveEn));
  const line = [[yt?.subscribers, "ui.subscribers"], [yt?.total_views, "home.yt"], [yt?.views_30d, "kit.current"]]
    .filter(([value]) => Number.isFinite(value)).map(([value, label]) => number(value) + " " + t(label));
  const node = $("#yt-summary");
  if (node) node.textContent = line.join(" · ");
  renderCharts();
}

$("#demo-filters")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-market]");
  if (!button || !snapshot) return;
  market = button.dataset.market;
  $$("[data-market]").forEach((entry) => entry.setAttribute("aria-pressed", String(entry === button)));
  renderDemo(snapshot.data);
});

const scope = $("#pilot-scope");
const midroll = $("#pilot-midroll");
const query = new URLSearchParams(location.search);
const scopes = { single: "kit.scopeSingle", triple: "kit.scopeTriple", hybrid: "kit.scopeHybrid" };
const requested = query.get("scope");
scope.value = Object.hasOwn(scopes, requested) ? requested : query.get("markets") === "3" ? "triple" : "single";
midroll.checked = query.get("midroll") === "1";

const euros = (value) => "€" + number(value);
function renderPricing() {
  const pricing = getPricing(new Date(), query.get("season"));
  for (const card of $$("[data-package]")) {
    const price = pricing[card.dataset.package];
    const label = $(".price-season", card);
    const old = $(".price-old", card);
    const discount = $(".price-discount", card);
    old.textContent = euros(price.regular);
    old.hidden = false;
    $(".price-number", card).textContent = euros(price.current);
    discount.textContent = "-" + price.discountPct + "%";
    label.textContent = pricing.season
      ? t("kit.season." + pricing.season.id) + (pricing.season.preview ? " · " + t("season.preview") : "") : "";
    label.hidden = !pricing.season;
    $(".price-offer", card).hidden = false;
  }
  $("#hybrid-commission").textContent = t("kit.commission", { suffix: pricing.hybrid.suffix.trim() });
  for (const option of scope.options) {
    const price = pricing[option.value];
    option.textContent = t(scopes[option.value], { price: euros(price.current) + price.suffix });
  }
  renderEstimator();
}

function pilotBrief() {
  const parts = [scope.selectedOptions[0].textContent, t("kit.adIncluded")];
  if (midroll.checked) parts.push(t("kit.midroll"));
  return parts.join(" · ");
}

function renderEstimator() {
  const share = $("#pilot-share-url");
  share.hidden = true;
  $("#pilot-copy-status").textContent = "";
  const brief = pilotBrief();
  $("#pilot-summary").textContent = brief;
  $("#pilot-email").href = "mailto:collabs@dogukanhakan.com?subject=" + encodeURIComponent(t("kit.pilotSubject"))
    + "&body=" + encodeURIComponent(t("kit.pilotPrompt", { brief }));
}
scope.addEventListener("change", renderEstimator);
midroll.addEventListener("change", renderEstimator);
$("#pilot-chat").addEventListener("click", () => window.openConcierge(t("kit.pilotPrompt", { brief: pilotBrief() })));
$("#pilot-copy-link").addEventListener("click", async () => {
  const quote = new URL("/media-kit", location.origin);
  quote.searchParams.set("scope", scope.value);
  if (midroll.checked) quote.searchParams.set("midroll", "1");
  if (["halloween", "blackfriday", "newyear"].includes(query.get("season"))) quote.searchParams.set("season", query.get("season"));
  quote.searchParams.set("lang", lang());
  quote.hash = "packages";
  const share = $("#pilot-share-url");
  const copied = await copyText(quote.href);
  $("#pilot-copy-status").textContent = t(copied ? "kit.quoteCopied" : "kit.quoteManual");
  share.hidden = copied;
  if (!copied) {
    share.value = quote.href;
    share.focus({ preventScroll: true });
    share.select();
  }
});
document.addEventListener("dh:language", renderPricing);
ready.then(renderPricing);

document.addEventListener("dh:language", render);
document.addEventListener("dh:theme", renderCharts);
document.addEventListener("dh:charts", renderCharts);
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
Promise.all([ready, liveYoutube()]).then(([, result]) => {
  youtube = result;
  if (youtube && snapshot) render();
});
