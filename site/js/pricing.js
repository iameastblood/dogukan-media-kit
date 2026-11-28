import { getActiveSeason } from "./seasonal.js";

export function getPricing(now = new Date(), preview = null) {
  const season = getActiveSeason(now, preview);
  const single = { id: "single", regular: season ? 250 : 150, current: 120, discountPct: season ? 52 : 20, suffix: "" };
  return {
    season,
    single,
    triple: { id: "triple", regular: season ? 550 : 245, current: 195, discountPct: season ? 65 : 20, suffix: "" },
    hybrid: { ...single, id: "hybrid", suffix: " + 15-20%" }
  };
}

export function formatPricingForPrompt({ season, single, triple, hybrid }) {
  const price = ({ regular, current, discountPct, suffix }) =>
    "€" + current + suffix + " (regular €" + regular + ", " + discountPct + "% off)";
  return (season?.offer || "Regular First-3 brand offer.") + " Single market: " + price(single)
    + "; three markets: " + price(triple) + "; Custom Hybrid: " + price(hybrid) + " tracked commission.";
}
