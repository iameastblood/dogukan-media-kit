const campaigns = {
  halloween: { start: 1024, end: 1101, offer: "Halloween: 52%-65% off First-3 brand bundles." },
  blackfriday: { start: 1120, end: 1202, offer: "Black Friday: 52%-65% off First-3 brand bundles." },
  newyear: { start: 1220, end: 105, offer: "New Year: 52%-65% off First-3 brand bundles." }
};

export function getActiveSeason(now = new Date(), preview = null) {
  const day = (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
  const active = Object.keys(campaigns).find((key) => {
    const { start, end } = campaigns[key];
    return start <= end ? day >= start && day <= end : day >= start || day <= end;
  });
  const id = Object.hasOwn(campaigns, preview) ? preview : active;
  if (!id) return null;

  const { end, offer } = campaigns[id];
  const endOfCampaign = Date.UTC(now.getUTCFullYear() + (id === "newyear" && day >= 1220 ? 1 : 0),
    Math.floor(end / 100) - 1, end % 100 + 1);
  return { id, offer, preview: id !== active, days: Math.max(1, Math.ceil((endOfCampaign - now) / 86400000)) };
}

export function mountSeason(t, element) {
  const season = getActiveSeason(new Date(), new URLSearchParams(location.search).get("season"));
  if (!season) return;
  const key = "dh_season_dismissed_" + season.id;
  document.documentElement.dataset.season = season.id;
  try { if (sessionStorage.getItem(key)) return; } catch {}

  const bar = element("aside", "season-bar");
  const label = element("a");
  label.href = "/media-kit" + (season.preview ? "?season=" + season.id : "") + "#packages";
  const close = element("button", "icon-button", "×");
  close.type = "button";
  const render = () => {
    label.textContent = t("season." + season.id) + (season.preview ? " · " + t("season.preview")
      : season.id === "blackfriday" ? " · " + t(season.days === 1 ? "season.day" : "season.days", { count: season.days }) : "");
    close.setAttribute("aria-label", t("ui.close"));
  };
  close.addEventListener("click", () => {
    try { sessionStorage.setItem(key, "1"); } catch {}
    document.removeEventListener("dh:language", render);
    bar.remove();
    document.querySelector(".wordmark")?.focus();
  });
  render();
  document.addEventListener("dh:language", render);
  bar.append(label, close);
  document.body.prepend(bar);
}
