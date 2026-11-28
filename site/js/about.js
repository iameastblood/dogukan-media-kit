import { $, ready, metrics, externalLink, logo } from "/js/shared.js";

$("#about-chat").addEventListener("click", () => window.openConcierge());

Promise.all([ready, metrics()]).then(([, { data }]) => {
  const official = [
    { platform: "youtube", handle: "@curious_earth1", url: "https://www.youtube.com/@curious_earth1" },
    { platform: "x", handle: "@eastblood_tr", url: "https://x.com/eastblood_tr" }
  ];
  const channels = (data?.social?.channels || []).filter((channel) => channel.status !== "coming_soon");
  const selected = new Map(official.map((channel) => [channel.platform + channel.handle, channel]));
  for (const channel of channels) selected.set(channel.platform + channel.handle, channel);
  const links = [...selected.values()].flatMap(({ url, platform, handle }) => {
    const link = externalLink(url, "social-chip");
    const icon = logo(platform);
    if (!link || !icon) return [];
    link.append(icon, handle);
    return [link];
  });
  $("#about-social").replaceChildren(...links);
});
