export const FIXED_RATES = {
  de: { id: "de", price: 150, market: "DE", handle: "@weltgeistdogukan", suffix: "" },
  en: { id: "en", price: 150, market: "EN", handle: "@iamdogukanhakan", suffix: "" },
  es: { id: "es", price: 95, market: "ES", handle: "@destellodogukan", suffix: "" },
  tr: { id: "tr", price: 95, market: "TR", handle: "@bendogukanhakan", suffix: "" },
  global: { id: "global", price: 250, markets: ["DE", "EN", "ES"], suffix: "" },
  hybrid: { id: "hybrid", price: 75, cap: 250, suffix: " + bonus/commission (cap €250)" }
};

export function getPricing() {
  return {
    season: null,
    de: { ...FIXED_RATES.de, current: FIXED_RATES.de.price },
    en: { ...FIXED_RATES.en, current: FIXED_RATES.en.price },
    es: { ...FIXED_RATES.es, current: FIXED_RATES.es.price },
    tr: { ...FIXED_RATES.tr, current: FIXED_RATES.tr.price },
    global: { ...FIXED_RATES.global, current: FIXED_RATES.global.price },
    hybrid: { ...FIXED_RATES.hybrid, current: FIXED_RATES.hybrid.price },
    // Legacy aliases kept for backwards-compatible links/consumers
    single: { ...FIXED_RATES.de, id: "single", current: FIXED_RATES.de.price },
    triple: { ...FIXED_RATES.global, id: "triple", current: FIXED_RATES.global.price }
  };
}

export function formatPricingForPrompt(pricing = getPricing()) {
  const { de, en, es, tr, global, hybrid } = pricing;
  return [
    "Fixed single-number sponsorship rates (no anchor discounts or pilot tiers):",
    `DE (@weltgeistdogukan) €${de.current};`,
    `EN (@iamdogukanhakan) €${en.current};`,
    `ES (@destellodogukan) €${es.current};`,
    `TR (@bendogukanhakan) €${tr.current};`,
    `Global 3-language package €${global.current};`,
    `Hybrid €${hybrid.current} base + bonus/commission (capped at €${hybrid.cap}).`,
    "Standard package scope: 1 concept, 3 localized language versions, 2 hooks per language, 30-day usage rights, Partnership Ads code, UTM story, 7-day report, Make-Good guarantee."
  ].join(" ");
}
