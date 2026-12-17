import { $, $$, ready, metrics, t, localized, element, number, timestamp, motion, logo, platformName, externalLink, chart, colors, growthChart, liveYoutube, lang, copyText } from "/js/shared.js";
import { getPricing } from "/js/pricing.js";

const PROOF_SNAPSHOT = {
  date: "2026-12-17",
  totalFollowers: 91534,
  totalViews30d: 1514791,
  channels: {
    de: {
      code: "de",
      handle: "weltgeistdogukan",
      url: "https://www.instagram.com/weltgeistdogukan/",
      followers: 41621,
      views30d: 855094,
      rate: 150,
      demo: {
        dach_total: 95.3,
        countries: [{ code: "DE", pct: 80.7 }],
        gender_female: 62.1,
        gender_male: 37.9,
        core_age: "35–54"
      }
    },
    en: {
      code: "en",
      handle: "iamdogukanhakan",
      url: "https://www.instagram.com/iamdogukanhakan/",
      followers: 21626,
      views30d: 552836,
      rate: 150,
      extra: "youtube",
      demo: {
        countries: [{ code: "US", pct: 47.9 }],
        gender_female: 57.5,
        gender_male: 42.5
      }
    },
    es: {
      code: "es",
      handle: "destellodogukan",
      url: "https://www.instagram.com/destellodogukan/",
      followers: 28281,
      views30d: 106861,
      rate: 95,
      extra: "tiktok",
      demo: {
        latam_led: true,
        countries: [
          { code: "MX", pct: 16.8 },
          { code: "VE", pct: 13.6 },
          { code: "AR", pct: 13.4 },
          { code: "ES", pct: 8.1 }
        ],
        gender_male: 63.4,
        gender_female: 36.6
      }
    },
    tr: {
      code: "tr",
      handle: "bendogukanhakan",
      url: "https://www.instagram.com/bendogukanhakan/",
      followers: 6,
      views30d: null,
      rate: 95
    }
  }
};

const marketOrder = ["de", "en", "es", "tr"];
const activeMarketOrder = ["de", "en", "es"];

let snapshot;
let youtube;
let market = "de";

const euros = (value) => "€" + number(value);
const percentage = (value) => number(value) + "%";

function proofChannel(code, data) {
  const base = PROOF_SNAPSHOT.channels[code];
  const isNewer = Boolean(data?.generated_at && data.generated_at > PROOF_SNAPSHOT.date);
  const ig = isNewer ? data?.instagram?.[base.handle] : null;
  return {
    ...base,
    followers: Number.isFinite(ig?.takipci) && ig.takipci > 0 ? ig.takipci : base.followers,
    views30d: Number.isFinite(ig?.icerik_goruntulenme_30g) && ig.icerik_goruntulenme_30g > 0 ? ig.icerik_goruntulenme_30g : base.views30d
  };
}

function summaryLine(value, label) {
  if (!Number.isFinite(value)) return null;
  const row = element("p");
  row.append(element("strong", "", number(value)), " · " + t(label));
  return row;
}

function marketCard(code, data) {
  const entry = proofChannel(code, data);
  const isTr = code === "tr";
  const card = element("article", "panel market");
  card.dataset.reveal = "";
  card.dataset.tilt = "";

  const head = element("div", "market-head");
  head.append(element("p", "market-code", code.toUpperCase()), element("span", "market-rate-pill mono", euros(entry.rate)));
  card.append(head, element("h3", "", t("market." + code)));

  const channels = element("div", "market-channels");
  const registered = data?.social?.channels || [];
  const en = youtube?.channels.iamdogukanhakan || data?.youtube?.iamdogukanhakan;
  const es = data?.tiktok?.destellodogukan;

  const platformPairs = [["instagram", entry.followers]];
  if (entry.extra === "youtube") platformPairs.push(["youtube", en?.subscribers]);
  if (entry.extra === "tiktok") platformPairs.push(["tiktok", es?.takipci]);

  for (const [platform, total] of platformPairs) {
    const account = registered.find((channel) => channel.platform === platform && channel.handle === "@" + entry.handle);
    const url = account?.url || (platform === "instagram" ? entry.url : null);
    const link = externalLink(url, "market-channel");
    const row = link || element("div", "market-channel");
    const descriptor = element("span");
    const metricText = Number.isFinite(total) && total > 0 && !(isTr && total < 100)
      ? " · " + number(total) + " " + t(platform === "youtube" ? "ui.subscribers" : "ui.followers")
      : "";
    descriptor.append(
      element("small", "", platformName(platform) + metricText),
      element("span", "", "@" + entry.handle)
    );
    row.append(logo(platform), descriptor);
    channels.append(row);
  }
  card.append(channels);

  if (isTr) {
    card.append(element("p", "muted market-note", t("kit.marketTr")));
  } else {
    const figures = element("div", "market-data");
    const rows = [summaryLine(entry.views30d, "kit.igViews")];
    if (entry.extra === "youtube" && Number.isFinite(en?.total_views)) {
      rows.push(summaryLine(en.total_views, "home.yt"));
    }
    figures.append(...rows.filter(Boolean));
    if (figures.childElementCount) card.append(figures);
  }
  return card;
}

function decorateReference(item) {
  const link = externalLink(item.url, "panel");
  if (!link) return null;
  const post = (snapshot?.data?.instagram_top_posts?.items || []).find((candidate) => candidate.url === item.url);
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
  if (!details || !snapshot?.data) return;
  const items = Object.values(snapshot.data.examples || {}).flat().map(decorateReference).filter(Boolean);
  details.hidden = !items.length;
  $(".reference-grid", details)?.replaceChildren(...items);
}

function renderProofNumbers() {
  const data = snapshot?.data;
  const de = proofChannel("de", data);
  const en = proofChannel("en", data);
  const es = proofChannel("es", data);

  const setNum = (selector, text) => {
    const node = $(selector);
    if (node) node.textContent = text;
  };
  const isEn = lang() === "en";
  setNum("#proof-total-followers", number(PROOF_SNAPSHOT.totalFollowers));
  setNum("#proof-total-views", isEn ? "1.52M" : "1,52M");
  setNum("#proof-de-followers", number(de.followers));
  setNum("#proof-de-views", number(de.views30d));
  setNum("#proof-en-followers", number(en.followers));
  setNum("#proof-en-views", number(en.views30d));
  setNum("#proof-es-followers", number(es.followers));
  setNum("#proof-es-views", number(es.views30d));
}

function series(label, data, backgroundColor) {
  return { label: t(label), data, backgroundColor, borderRadius: 3, maxBarThickness: 48 };
}

function renderReach(data) {
  const views = activeMarketOrder.map((code) => proofChannel(code, data).views30d);
  const palette = colors();
  chart(
    "#reach-chart",
    "bar",
    activeMarketOrder.map((code) => code.toUpperCase()),
    [series("kit.current", views, palette.ember)],
    { column: t("kit.markets") }
  );
}

function geographyRows(code) {
  const demo = PROOF_SNAPSHOT.channels[code]?.demo || {};
  const rows = [];
  if (Number.isFinite(demo.dach_total)) rows.push([t("kit.dach"), demo.dach_total]);
  for (const place of demo.countries || []) {
    rows.push([t("country." + place.code, {}, place.code), place.pct]);
  }
  const nodes = rows.flatMap(([label, value]) => {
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
  if (demo.core_age) {
    const ageNote = element("p", "caption mono", t("kit.ageCoreLabel") + ": " + demo.core_age);
    nodes.push(ageNote);
  }
  if (demo.latam_led) {
    nodes.push(element("p", "caption", t("kit.latamNote")));
  }
  return nodes;
}

function renderDemo() {
  const demo = PROOF_SNAPSHOT.channels[market]?.demo || {};
  $("#geography")?.replaceChildren(...geographyRows(market));

  const fields = [];
  if (Number.isFinite(demo.gender_female)) fields.push([t("kit.women"), demo.gender_female, "ember"]);
  if (Number.isFinite(demo.gender_male)) fields.push([t("kit.men"), demo.gender_male, "ice"]);
  if (Number.isFinite(demo.dach_total)) fields.push([t("kit.dachShort"), demo.dach_total, "mint"]);
  for (const place of (demo.countries || []).slice(0, 2)) {
    fields.push([t("country." + place.code, {}, place.code), place.pct, "amber"]);
  }

  const palette = colors();
  chart(
    "#demo-chart",
    "bar",
    fields.map(([label]) => label),
    [{
      ...series("kit.demographics", fields.map(([, value]) => value), fields.map(([, , colorKey]) => palette[colorKey] || palette.ember)),
      maxBarThickness: 44
    }],
    { percent: true, column: t("kit.demographics") }
  );
}

function renderCharts() {
  const data = snapshot?.data || null;
  renderReach(data);
  renderDemo();
  if (data?.youtube?.iamdogukanhakan?.daily_30d) {
    growthChart("#yt-chart", data.youtube.iamdogukanhakan.daily_30d);
  }
}

function render() {
  renderProofNumbers();
  const data = snapshot?.data || null;
  const cached = Boolean(snapshot?.cached);

  const grid = $("#markets");
  grid?.replaceChildren(...marketOrder.map((code) => marketCard(code, data)));
  if (grid) motion(grid);

  if (data) {
    renderReferences();
    const baseEn = data.youtube?.iamdogukanhakan;
    const liveEn = youtube?.channels.iamdogukanhakan;
    const yt = liveEn ? { ...baseEn, ...liveEn, fetched_at: youtube.fetched_at } : baseEn;
    timestamp("#yt-stamp", yt?.fetched_at, cached, Boolean(liveEn));
    const line = [[yt?.subscribers, "ui.subscribers"], [yt?.total_views, "home.yt"], [yt?.views_30d, "kit.current"]]
      .filter(([value]) => Number.isFinite(value))
      .map(([value, label]) => number(value) + " " + t(label));
    const node = $("#yt-summary");
    if (node && line.length) node.textContent = line.join(" · ");
  }
  renderCharts();
}

$("#demo-filters")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-market]");
  if (!button) return;
  market = button.dataset.market;
  $$("[data-market]").forEach((entry) => entry.setAttribute("aria-pressed", String(entry === button)));
  renderDemo();
});

const scope = $("#pilot-scope");
const midroll = $("#pilot-midroll");
const query = new URLSearchParams(location.search);
const scopeKeys = {
  de: "kit.scopeDe",
  en: "kit.scopeEn",
  es: "kit.scopeEs",
  tr: "kit.scopeTr",
  global: "kit.scopeGlobal",
  hybrid: "kit.scopeHybrid"
};
const legacyScopeMap = { single: "de", triple: "global" };
const rawRequested = query.get("scope");
const normalizedScope = legacyScopeMap[rawRequested] || rawRequested;
if (scope) {
  scope.value = Object.hasOwn(scopeKeys, normalizedScope) ? normalizedScope : "global";
}
if (midroll) midroll.checked = query.get("midroll") === "1";

function renderPricing() {
  const pricing = getPricing();
  for (const card of $$("[data-package]")) {
    const pkg = pricing[card.dataset.package];
    if (!pkg) continue;
    const priceNode = $(".price-number, .rate-price", card);
    if (priceNode) priceNode.textContent = euros(pkg.current);
  }
  if (scope) {
    for (const option of scope.options) {
      const pkg = pricing[option.value];
      if (!pkg || !scopeKeys[option.value]) continue;
      option.textContent = t(scopeKeys[option.value], {
        price: euros(pkg.current),
        cap: pkg.cap ? euros(pkg.cap) : ""
      });
    }
  }
  renderEstimator();
}

function campaignBrief() {
  const selectedText = scope?.selectedOptions?.[0]?.textContent || "Global · €250";
  const parts = [selectedText, t("kit.adIncluded")];
  if (midroll?.checked) parts.push(t("kit.midroll"));
  return parts.join(" · ");
}

function renderEstimator() {
  const share = $("#pilot-share-url");
  if (share) share.hidden = true;
  const copyStatus = $("#pilot-copy-status");
  if (copyStatus) copyStatus.textContent = "";
  const brief = campaignBrief();
  const summary = $("#pilot-summary");
  if (summary) summary.textContent = brief;
  const emailLink = $("#pilot-email");
  if (emailLink) {
    emailLink.href = "mailto:collabs@dogukanhakan.com?subject=" + encodeURIComponent(t("kit.pilotSubject"))
      + "&body=" + encodeURIComponent(t("kit.pilotPrompt", { brief }));
  }
}

scope?.addEventListener("change", renderEstimator);
midroll?.addEventListener("change", renderEstimator);
$("#pilot-chat")?.addEventListener("click", () => window.openConcierge(t("kit.pilotPrompt", { brief: campaignBrief() })));
$("#pilot-copy-link")?.addEventListener("click", async () => {
  const quote = new URL("/media-kit", location.origin);
  if (scope) quote.searchParams.set("scope", scope.value);
  if (midroll?.checked) quote.searchParams.set("midroll", "1");
  quote.searchParams.set("lang", lang());
  quote.hash = "packages";
  const share = $("#pilot-share-url");
  const copied = await copyText(quote.href);
  $("#pilot-copy-status").textContent = t(copied ? "kit.quoteCopied" : "kit.quoteManual");
  if (share) {
    share.hidden = copied;
    if (!copied) {
      share.value = quote.href;
      share.focus({ preventScroll: true });
      share.select();
    }
  }
});

document.addEventListener("dh:language", () => {
  renderPricing();
  render();
});
document.addEventListener("dh:theme", renderCharts);
document.addEventListener("dh:charts", renderCharts);

ready.then(() => {
  renderPricing();
  render();
});
Promise.all([ready, metrics()]).then(([, result]) => {
  snapshot = result;
  render();
});
Promise.all([ready, liveYoutube()]).then(([, result]) => {
  youtube = result;
  if (youtube && snapshot) render();
});
