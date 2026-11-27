(function () {
  "use strict";

  // Crisp inline SVG flags (renders identically across Windows, macOS, iOS, Android)
  const FLAGS = {
    DE: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#111"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/></svg>',
    AT: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#ED2939"/><rect y="6.67" width="30" height="6.67" fill="#FFF"/><rect y="13.33" width="30" height="6.67" fill="#ED2939"/></svg>',
    CH: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#D52B1E"/><rect x="13" y="4" width="4" height="12" fill="#FFF"/><rect x="9" y="8" width="12" height="4" fill="#FFF"/></svg>',
    US: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#B22234"/><path d="M0 2.5h30M0 6.2h30M0 9.9h30M0 13.6h30M0 17.3h30" stroke="#FFF" stroke-width="1.5"/><rect width="13" height="10.8" fill="#3C3B6E"/><circle cx="3" cy="2.6" r="0.7" fill="#FFF"/><circle cx="6.5" cy="2.6" r="0.7" fill="#FFF"/><circle cx="10" cy="2.6" r="0.7" fill="#FFF"/><circle cx="4.8" cy="5.4" r="0.7" fill="#FFF"/><circle cx="8.3" cy="5.4" r="0.7" fill="#FFF"/><circle cx="3" cy="8.2" r="0.7" fill="#FFF"/><circle cx="6.5" cy="8.2" r="0.7" fill="#FFF"/><circle cx="10" cy="8.2" r="0.7" fill="#FFF"/></svg>',
    GB: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#FFF" stroke-width="3.6"/><path d="M0 0l30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#FFF" stroke-width="5.2"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3"/></svg>',
    CA: '<svg viewBox="0 0 30 20"><rect width="7.5" height="20" fill="#D80621"/><rect x="7.5" width="15" height="20" fill="#FFF"/><rect x="22.5" width="7.5" height="20" fill="#D80621"/><path d="M15 5l1.3 3.2 2.7-.7-1.1 2.7 1.8 1.4-2.5.6.3 1.8h-2v2h-1v-2h-2l.3-1.8-2.5-.6 1.8-1.4-1.1-2.7 2.7.7z" fill="#D80621"/></svg>',
    AU: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#012169"/><rect width="14" height="10" fill="#012169"/><path d="M0 0l14 10M14 0L0 10" stroke="#FFF" stroke-width="1.8"/><path d="M7 0v10M0 5h14" stroke="#FFF" stroke-width="2.8"/><path d="M7 0v10M0 5h14" stroke="#C8102E" stroke-width="1.5"/><circle cx="22" cy="6" r="1.2" fill="#FFF"/><circle cx="25" cy="11" r="1" fill="#FFF"/><circle cx="21" cy="15" r="1.2" fill="#FFF"/><circle cx="7" cy="15" r="1.6" fill="#FFF"/></svg>',
    ES: '<svg viewBox="0 0 30 20"><rect width="30" height="5" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/><rect y="15" width="30" height="5" fill="#AA151B"/><rect x="6" y="7" width="3.2" height="5.5" rx="0.6" fill="#AA151B"/></svg>',
    MX: '<svg viewBox="0 0 30 20"><rect width="10" height="20" fill="#006847"/><rect x="10" width="10" height="20" fill="#FFF"/><rect x="20" width="10" height="20" fill="#CE1126"/><circle cx="15" cy="10" r="2.2" fill="#8B5A2B"/></svg>',
    AR: '<svg viewBox="0 0 30 20"><rect width="30" height="6.67" fill="#74ACDF"/><rect y="6.67" width="30" height="6.67" fill="#FFF"/><rect y="13.33" width="30" height="6.67" fill="#74ACDF"/><circle cx="15" cy="10" r="2" fill="#F6B40E"/></svg>',
    CO: '<svg viewBox="0 0 30 20"><rect width="30" height="10" fill="#FCD116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#CE1126"/></svg>',
    CL: '<svg viewBox="0 0 30 20"><rect width="30" height="10" fill="#FFF"/><rect y="10" width="30" height="10" fill="#D52B1E"/><rect width="10" height="10" fill="#0039A6"/><circle cx="5" cy="5" r="1.8" fill="#FFF"/></svg>',
    TR: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#E30A17"/><circle cx="11.5" cy="10" r="4.8" fill="#FFF"/><circle cx="12.8" cy="10" r="3.85" fill="#E30A17"/><polygon points="16.4,10 18.4,10.65 17.2,8.95 17.2,11.05 18.4,9.35" fill="#FFF"/></svg>'
  };

  const I18N = {
    en: {
      brandSubtitle: "Multilingual Science & Nature Studio",
      navChannels: "Channels",
      navCuriousEarth: "Curious Earth",
      navAnalytics: "Analytics",
      navShowcase: "Showcase",
      navPackages: "Partnerships",
      navContact: "Contact",
      navCta: "Book a Pilot",
      organicTag: "100% Organic Editorial Network",
      heroTitle: "Curiosity travels across borders. <em>Your brand can too.</em>",
      heroLead: "One documentary-grade short-form and long-form production studio reaching thinking adults (96%+ aged 25+) natively in German, English, and Spanish across Instagram, TikTok, and YouTube.",
      chipDach: "DACH Tier-1",
      chipAnglo: "US & Anglo",
      chipEs: "Spain & LATAM",
      chipTr: "Turkey · Soon",
      heroCtaPrimary: "Request a 15-Second Concept",
      heroCtaSecondary: "Explore Curious Earth",
      founderTitle: "Founder & Creative Director",
      organicShort: "100% Organic",
      stripAudience: "Total Audience",
      stripPeak: "Peak Month",
      stripMarkets: "Active Markets",
      kpi1Label: "Total Organic Audience",
      kpi2Label: "Peak Monthly Reach",
      kpi2Sub: "Up to 13M+ single-month peak on German DACH",
      kpi3Label: "Active Multi-Platform Views",
      kpi4Label: "Adult Buying Power (25+)",
      kpi4Sub: "95.7% DACH Tier-1 · 65.1% US/UK/CA/AU",
      channelsEyebrow: "SHORT-FORM NETWORK",
      channelsTitle: "Three Active Language Hubs. One Expanding Network.",
      channelsLead: "Each language hub unifies its Instagram, TikTok, or YouTube Shorts audience under one roof. Daily automated sync keeps numbers current.",
      ceEyebrow: "FLAGSHIP YOUTUBE DOCUMENTARY CHANNEL",
      ceDesc: "Original 8-15 minute cinematic science, engineering, and natural-world documentaries built for high-retention YouTube audiences. Ideal for 60-90 second dedicated mid-roll brand integrations with strong viewer trust and 10-language global dubbing reach.",
      ceSubsLbl: "Subscribers",
      ceViewsLbl: "Total Views",
      ceVideosLbl: "Published Videos",
      ceDubTag: "10-Lang Dubbing",
      ceTag1: "60-90s Dedicated Mid-Roll",
      ceTag2: "Long-Form + Bridge Shorts",
      ceTag3: "US & Global Tier-1 RPM Audience",
      ceCta: "Sponsor a Curious Earth Episode",
      ceWatchBtn: "Visit YouTube Channel ->",
      ceChartTitle: "30-Day Breakout Trajectory",
      analyticsEyebrow: "AUDIENCE INTELLIGENCE",
      analyticsTitle: "Live Geography, Growth & Buyer Demographics",
      analyticsLead: "Short-form discovery naturally moves in viral waves. We transparently show both live rolling snapshots and proven peak capacity alongside adult buyer demographics.",
      geoPanelTitle: "Geographic Distribution by Market",
      geoPanelSub: "Select a market to inspect country shares",
      demoChartTitle: "Age & Gender Profile",
      demoChartSub: "High-purchasing-power adult audience (25+)",
      age25Short: "Aged 25+",
      reachChartTitle: "Viral Wave Capacity vs. Live Footprint",
      reachChartSub: "Proven peak monthly reach per market compared with live rolling volume (in millions)",
      peakNoteTag: "Peak 30M+ · Live Synced",
      ytChartTitle: "YouTube Shorts (EN) Momentum",
      showcaseEyebrow: "EDITORIAL SHOWCASE",
      showcaseTitle: "High-Retention Storytelling Brands Trust",
      filterAll: "All Markets",
      val1Title: "Paid Ads Ready (Whitelisting & Spark Ads)",
      val1Desc: "Every package includes 30-day Paid Usage / Partnership Ad Code rights so your growth team can amplify winning creatives directly in Meta and TikTok Ads Manager.",
      val2Title: "Zero Agency Bottleneck Across 3 Languages",
      val2Desc: "No coordinating three separate influencers. One approved script is localized natively into German, English, and Spanish with studio-grade 4K visual storytelling.",
      val3Title: "Built for Digital, SaaS, Apps & Global Brands",
      val3Desc: "Fastest turnaround for software, mobile apps, eSIM, VPN, learning platforms, streaming, pet-tech, and science-led consumer brands. Zero shipping delays.",
      packagesEyebrow: "PARTNERSHIP PACKAGES",
      packagesTitle: "Transparent First-Partner Pilot Rates",
      packagesLead: "Designed to remove first-campaign friction. Test performance in one market, deploy across all three languages, or sponsor a Curious Earth documentary episode.",
      pkg1Tier: "Single-Market Test",
      pkg1Name: "Single-Market Pilot",
      pkg1Badge: "First-Partner Pilot",
      pkg1MicroNote: "Single-format micro-test or raw 15s ad creative option from EUR 95.",
      pkg1F1: "1 custom 4K editorial Reel (DE, EN, or ES)",
      pkg1F2: "Direct link Story frame with tracked UTM",
      pkg1F3: "30-day Paid Usage / Spark Ads Code included",
      pkg1F4: "24h concept storyboard before production",
      pkg2Ribbon: "Most Popular · 3 Markets",
      pkg2Tier: "Global Launch",
      pkg2Name: "Tri-Continental 3-in-1",
      pkg2Badge: "First-3 Case-Study Rate",
      pkg2MicroNote: "All 3 languages + Spanish TikTok + English YouTube Shorts in one brief.",
      pkg2F1: "Native localized launch across DE, EN & ES Instagram",
      pkg2F2: "Includes Spanish TikTok & English YouTube Shorts drop",
      pkg2F3: "30-day Meta Partnership & Spark Ads Usage Rights",
      pkg2F4: "Full 7-day post-campaign performance report",
      pkg3Tier: "Performance / Documentary",
      pkg3Name: "Hybrid or Curious Earth Mid-Roll",
      pkg3Badge: "Guaranteed Production",
      pkg3Plus: "+ 15-20%",
      pkg3MicroNote: "Hybrid base + commission for SaaS/Apps, or custom quote for Curious Earth 60-90s documentary mid-rolls.",
      pkg3F1: "Guaranteed base fee covers 4K editorial production",
      pkg3F2: "Tracked referral link or custom audience discount code",
      pkg3F3: "Optional 60-90s Curious Earth YouTube integration",
      pkg3F4: "Zero pure unpaid affiliate listings",
      pkgCta: "Select This Package",
      guaranteeTitle: "Risk-Free Make-Good Performance Buffer",
      guaranteeDesc: "If a sponsored video underperforms our 10-Reel rolling median within 30 days, we deliver a complimentary follow-up integration or +30 days of free Paid Ad Code extension at zero additional cost.",
      payoutTitle: "Global Payouts & Invoicing",
      payoutDesc: "Flexible worldwide settlements via SEPA / Wire Transfer (IBAN), Wise, Payoneer, or Crypto (USDC/USDT). Creator agreement and formal invoice provided upon request.",
      shippingTitle: "Digital-First & Customs Policy",
      shippingDesc: "Digital apps, software, and services launch in 48-72 hours with zero shipping friction. Physical hardware is accepted only with DDP (customs duties prepaid) or local Turkish distribution.",
      contactEyebrow: "DIRECT COLLABORATION DESK",
      contactTitle: "Get a Custom 15-Second Concept in 24 Hours",
      contactLead: "Tell us your brand and target market. We will send back a tailored documentary integration angle - zero obligation.",
      directEmailLabel: "Direct Partnerships Email",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      step1: "Concept in 24h",
      step2: "Draft Approval",
      step3: "Multi-Market Drop",
      formBrand: "Brand / Company Name",
      formPackage: "Preferred Package",
      formMarket: "Target Market",
      formGoal: "Campaign Goal (Optional)",
      formSubmit: "Open Pre-Filled Email Brief",
      optGlobal: "Tri-Continental 3-in-1 (EUR 195 / $210)",
      optPilot: "Single-Market Pilot (EUR 120 / $129)",
      optHybrid: "Hybrid Base + Rev Share (EUR 120 + 15-20%)",
      optCuriousEarth: "Curious Earth YouTube Mid-Roll (60-90s)",
      optCustom: "Custom Campaign / Spec-Ad",
      footerCopy: "100% Organic Multilingual Science & Documentary Network",
      watchLink: "Watch post ->",
      followersLbl: "Followers",
      liveViewsLbl: "30d Views",
      sharesLbl: "30d Shares",
      femaleLbl: "Female",
      maleLbl: "Male",
      ageCoreLbl: "Core Buyers (25-54)",
      ageTotalLbl: "Total Adults (25+)",
      peakDatasetLbl: "Peak Monthly Capacity (M)",
      liveDatasetLbl: "Live Multi-Platform Volume (M)",
      trSoonBadge: "Coming Soon",
      trSoonTitle: "Turkish Market Hub",
      trSoonDesc: "Our newest Turkish-language science & nature network is currently in early growth and will open for sponsorships soon."
    },
    de: {
      brandSubtitle: "Mehrsprachiges Wissenschafts- & Natur-Studio",
      navChannels: "Kanäle",
      navCuriousEarth: "Curious Earth",
      navAnalytics: "Analysen",
      navShowcase: "Beispiele",
      navPackages: "Pakete",
      navContact: "Kontakt",
      navCta: "Pilot anfragen",
      organicTag: "100% Organisches Redaktionsnetzwerk",
      heroTitle: "Neugier kennt keine Grenzen. <em>Ihre Marke auch nicht.</em>",
      heroLead: "Ein dokumentarisches 4K-Produktionsstudio für kaufkräftige Erwachsene (96%+ ab 25 Jahren) nativ auf Deutsch, Englisch und Spanisch auf Instagram, TikTok und YouTube.",
      chipDach: "DACH Tier-1",
      chipAnglo: "USA & Anglo",
      chipEs: "Spanien & LATAM",
      chipTr: "Türkei · Bald",
      heroCtaPrimary: "15-Sekunden-Konzept anfordern",
      heroCtaSecondary: "Curious Earth entdecken",
      founderTitle: "Gründer & Creative Director",
      organicShort: "100% Organisch",
      stripAudience: "Gesamtreichweite",
      stripPeak: "Spitzenmonat",
      stripMarkets: "Aktive Märkte",
      kpi1Label: "Organische Gesamt-Community",
      kpi2Label: "Monatliche Spitzenreichweite",
      kpi2Sub: "Bis zu 13 Mio.+ Monats-Peak allein im DACH-Kanal",
      kpi3Label: "Aktive Multi-Plattform-Aufrufe",
      kpi4Label: "Kaufkräftige Zielgruppe (25+)",
      kpi4Sub: "95,7% DACH Tier-1 · 65,1% USA/UK/CA/AU",
      channelsEyebrow: "KURZVIDEO-NETZWERK",
      channelsTitle: "Drei aktive Sprach-Hubs. Ein wachsendes Netzwerk.",
      channelsLead: "Jeder Sprach-Hub bündelt Instagram, TikTok oder YouTube Shorts unter einem Dach. Täglich automatisierte Synchronisation.",
      ceEyebrow: "FLAGGSCHIFF YOUTUBE-DOKUMENTATIONSKANAL",
      ceDesc: "Originale 8-15-minütige Wissenschafts-, Technik- und Naturdokumentationen für YouTube-Zuschauer mit hoher Verweildauer. Optimal für 60-90-sekündige Mid-Roll-Integrationen und globale 10-Sprachen-Synchronisation.",
      ceSubsLbl: "Abonnenten",
      ceViewsLbl: "Gesamtaufrufe",
      ceVideosLbl: "Videos",
      ceDubTag: "10-Sprachen-Dubbing",
      ceTag1: "60-90s Mid-Roll Integration",
      ceTag2: "Langformat + Bridge Shorts",
      ceTag3: "USA & Globales Tier-1-Publikum",
      ceCta: "Curious Earth Episode sponsern",
      ceWatchBtn: "YouTube-Kanal öffnen ->",
      ceChartTitle: "30-Tage-Wachstumskurve",
      analyticsEyebrow: "ZIELGRUPPEN-DATEN",
      analyticsTitle: "Geografie, Wachstum & Demografie im Überblick",
      analyticsLead: "Kurzvideo-Reichweite bewegt sich natürlich in Wellen. Wir zeigen transparent sowohl die aktuellen Live-Zahlen als auch die bewiesene Spitzenkapazität und Demografie.",
      geoPanelTitle: "Geografische Verteilung nach Markt",
      geoPanelSub: "Markt wählen, um Länderanteile zu prüfen",
      demoChartTitle: "Alters- & Geschlechterprofil",
      demoChartSub: "Kaufkräftige erwachsene Zielgruppe (25+)",
      age25Short: "25+ Jahre",
      reachChartTitle: "Virale Spitzenkapazität vs. Live-Volumen",
      reachChartSub: "Bewiesener Monats-Peak je Markt im Vergleich zum aktuellen Volumen (in Millionen)",
      peakNoteTag: "Peak 30 Mio.+ · Live-Sync",
      ytChartTitle: "YouTube Shorts (EN) Wachstum",
      showcaseEyebrow: "REDAKTIONELLE BEISPIELE",
      showcaseTitle: "Storytelling mit hoher Haltedauer",
      filterAll: "Alle Märkte",
      val1Title: "Paid-Ads-fähig (Whitelisting & Spark Ads)",
      val1Desc: "Jedes Paket enthält 30 Tage Paid-Usage-Rechte / Ad Code, damit Ihr Performance-Team starke Creatives direkt im Meta oder TikTok Ads Manager skalieren kann.",
      val2Title: "Kein Agentur-Reibungsverlust in 3 Sprachen",
      val2Desc: "Kein Koordinieren von drei Einzel-Creatorn. Ein freigegebenes Skript wird nativ auf Deutsch, Englisch und Spanisch in 4K-Qualität umgesetzt.",
      val3Title: "Ideal für Apps, SaaS, Digital- & globale Marken",
      val3Desc: "Schnellste Umsetzung für Software, Apps, eSIM, VPN, Lernplattformen, Streaming und wissenschaftsnahe Marken ohne Versand- oder Zollverzögerung.",
      packagesEyebrow: "KOOPERATIONSPAKETE",
      packagesTitle: "Transparente Erstpartner-Pilotpreise",
      packagesLead: "Entwickelt für risikofreies Testen. Starten Sie in einem Markt, schalten Sie alle drei Sprachen frei oder sponsern Sie eine Curious Earth Dokumentation.",
      pkg1Tier: "Einzelmarkt-Test",
      pkg1Name: "Einzelmarkt-Pilot",
      pkg1Badge: "Erstpartner-Pilot",
      pkg1MicroNote: "Einzelformat-Mikrotest oder 15s-Ad-Creative ab EUR 95 möglich.",
      pkg1F1: "1 maßgeschneidertes 4K-Reel (DE, EN oder ES)",
      pkg1F2: "Direkter Link-Story-Frame mit UTM-Tracking",
      pkg1F3: "30 Tage Paid Usage / Spark Ads Code inklusive",
      pkg1F4: "24h-Konzept-Storyboard vor Produktion",
      pkg2Ribbon: "Beliebteste Wahl · 3 Märkte",
      pkg2Tier: "Globaler Rollout",
      pkg2Name: "Tri-Continental 3-in-1",
      pkg2Badge: "Erste-3-Case-Study-Tarif",
      pkg2MicroNote: "Alle 3 Sprachen + spanisches TikTok + englische YouTube Shorts in einem Briefing.",
      pkg2F1: "Native Ausspielung auf DE-, EN- & ES-Instagram",
      pkg2F2: "Inklusive TikTok ES & YouTube Shorts EN",
      pkg2F3: "30 Tage Meta Partnership & Spark Ads Nutzungsrechte",
      pkg2F4: "Vollständiger 7-Tage-Performance-Report",
      pkg3Tier: "Performance / Dokumentation",
      pkg3Name: "Hybrid oder Curious Earth Mid-Roll",
      pkg3Badge: "Garantierte Produktion",
      pkg3Plus: "+ 15-20%",
      pkg3MicroNote: "Hybrid-Basis + Provision für SaaS/Apps oder individuelles Angebot für Curious Earth 60-90s Mid-Rolls.",
      pkg3F1: "Fixe Produktionsbasis für 4K-Umsetzung",
      pkg3F2: "Trackbarer Empfehlungslink oder Rabattcode",
      pkg3F3: "Optionale 60-90s Curious Earth YouTube-Integration",
      pkg3F4: "Keine rein unbezahlten Affiliate-Postings",
      pkgCta: "Dieses Paket wählen",
      guaranteeTitle: "Risikofreier Make-Good-Leistungspuffer",
      guaranteeDesc: "Bleibt ein gesponsertes Video nach 30 Tagen unter unserem 10-Reel-Median, liefern wir ohne Zusatzkosten eine kostenfreie Folge-Integration oder +30 Tage kostenlosen Ad Code.",
      payoutTitle: "Globale Zahlung & Rechnungsstellung",
      payoutDesc: "Flexible Abrechnung per SEPA / Banküberweisung (IBAN), Wise, Payoneer oder Krypto (USDC/USDT). Vertrag und Rechnung auf Wunsch.",
      shippingTitle: "Digital-First & Zollhinweis",
      shippingDesc: "Digitale Produkte und Apps starten in 48-72 Stunden. Physische Produkte in die Türkei nur bei vollständiger Zollübernahme (DDP) oder lokalem Vertrieb.",
      contactEyebrow: "DIREKTER KOOPERATIONSKONTAKT",
      contactTitle: "Ihr 15-Sekunden-Konzept in 24 Stunden",
      contactLead: "Nennen Sie uns Ihre Marke und den Zielmarkt. Sie erhalten einen konkreten Story-Vorschlag - komplett unverbindlich.",
      directEmailLabel: "Direkte Kooperations-E-Mail",
      copyBtn: "Kopieren",
      copiedBtn: "Kopiert",
      step1: "Konzept in 24h",
      step2: "Entwurfsfreigabe",
      step3: "Multi-Markt-Launch",
      formBrand: "Marke / Unternehmen",
      formPackage: "Gewünschtes Paket",
      formMarket: "Zielmarkt",
      formGoal: "Kampagnenziel (Optional)",
      formSubmit: "Vorausgefüllte E-Mail öffnen",
      optGlobal: "Tri-Continental 3-in-1 (EUR 195 / $210)",
      optPilot: "Einzelmarkt-Pilot (EUR 120 / $129)",
      optHybrid: "Hybrid-Basis + Provision (EUR 120 + 15-20%)",
      optCuriousEarth: "Curious Earth YouTube Mid-Roll (60-90s)",
      optCustom: "Individuelle Kampagne / Spec-Ad",
      footerCopy: "100% Organisches Mehrsprachiges Wissenschafts- & Doku-Netzwerk",
      watchLink: "Beitrag ansehen ->",
      followersLbl: "Follower",
      liveViewsLbl: "30T Aufrufe",
      sharesLbl: "30T Shares",
      femaleLbl: "Frauen",
      maleLbl: "Männer",
      ageCoreLbl: "Kernzielgruppe (25-54)",
      ageTotalLbl: "Erwachsene gesamt (25+)",
      peakDatasetLbl: "Monatliche Spitzenkapazität (Mio.)",
      liveDatasetLbl: "Aktuelles Volumen (Mio.)",
      trSoonBadge: "Bald verfügbar",
      trSoonTitle: "Türkischer Markt-Hub",
      trSoonDesc: "Unser neuer türkischsprachiger Wissenschafts- und Naturkanal befindet sich im Aufbau und öffnet bald für Kooperationen."
    },
    es: {
      brandSubtitle: "Estudio Multilingüe de Ciencia y Naturaleza",
      navChannels: "Canales",
      navCuriousEarth: "Curious Earth",
      navAnalytics: "Analítica",
      navShowcase: "Ejemplos",
      navPackages: "Paquetes",
      navContact: "Contacto",
      navCta: "Solicitar Piloto",
      organicTag: "Red Editorial 100% Orgánica",
      heroTitle: "La curiosidad cruza fronteras. <em>Tu marca también puede.</em>",
      heroLead: "Un estudio documental 4K en formato corto y largo dirigido a adultos con poder adquisitivo (96%+ mayores de 25) en alemán, inglés y español en Instagram, TikTok y YouTube.",
      chipDach: "DACH Tier-1",
      chipAnglo: "EE.UU. y Anglo",
      chipEs: "España y LATAM",
      chipTr: "Turquía · Pronto",
      heroCtaPrimary: "Pedir Concepto de 15 Segundos",
      heroCtaSecondary: "Explorar Curious Earth",
      founderTitle: "Fundador y Director Creativo",
      organicShort: "100% Orgánico",
      stripAudience: "Audiencia Total",
      stripPeak: "Pico Mensual",
      stripMarkets: "Mercados Activos",
      kpi1Label: "Audiencia Orgánica Total",
      kpi2Label: "Alcance Mensual Pico",
      kpi2Sub: "Hasta 13M+ en un solo mes en el canal alemán DACH",
      kpi3Label: "Volumen Multiplataforma Activo",
      kpi4Label: "Público Adulto (25+)",
      kpi4Sub: "95,7% DACH Tier-1 · 65,1% EE.UU./UK/CA/AU",
      channelsEyebrow: "RED DE VIDEO CORTO",
      channelsTitle: "Tres Mercados Activos. Una Red en Expansión.",
      channelsLead: "Cada idioma unifica su audiencia de Instagram, TikTok o YouTube Shorts bajo un solo techo con sincronización diaria automática.",
      ceEyebrow: "CANAL DOCUMENTAL INSIGNIA EN YOUTUBE",
      ceDesc: "Documentales cinematográficos de 8-15 minutos sobre ciencia, ingeniería y naturaleza diseñados para máxima retención en YouTube. Ideal para menciones mid-roll de 60-90 segundos y alcance global en 10 idiomas.",
      ceSubsLbl: "Suscriptores",
      ceViewsLbl: "Vistas Totales",
      ceVideosLbl: "Videos",
      ceDubTag: "Doblaje 10 Idiomas",
      ceTag1: "Mid-Roll Dedicado 60-90s",
      ceTag2: "Documental + Shorts Puente",
      ceTag3: "Audiencia Tier-1 EE.UU. y Global",
      ceCta: "Patrocinar un Episodio de Curious Earth",
      ceWatchBtn: "Visitar Canal de YouTube ->",
      ceChartTitle: "Crecimiento Explosivo en 30 Días",
      analyticsEyebrow: "INTELIGENCIA DE AUDIENCIA",
      analyticsTitle: "Geografía, Crecimiento y Demografía Real",
      analyticsLead: "El video corto avanza en olas virales. Mostramos con total transparencia tanto los datos vivos actuales como nuestra capacidad pico demostrada y demografía adulta.",
      geoPanelTitle: "Distribución Geográfica por Mercado",
      geoPanelSub: "Selecciona un mercado para ver los países",
      demoChartTitle: "Perfil de Edad y Género",
      demoChartSub: "Audiencia adulta con alto poder de compra (25+)",
      age25Short: "Mayores de 25",
      reachChartTitle: "Capacidad Viral Pico vs. Volumen Vivo",
      reachChartSub: "Alcance mensual pico demostrado frente al volumen activo (en millones)",
      peakNoteTag: "Pico 30M+ · Datos Vivos",
      ytChartTitle: "Crecimiento en YouTube Shorts (EN)",
      showcaseEyebrow: "CASOS EDITORIALES",
      showcaseTitle: "Narrativa de Alta Retención para Marcas",
      filterAll: "Todos",
      val1Title: "Listo para Paid Ads (Whitelisting y Spark Ads)",
      val1Desc: "Cada paquete incluye 30 días de derechos de uso publicitario / Ad Code para que tu equipo escale creativos ganadores en Meta y TikTok Ads Manager.",
      val2Title: "Sin Fricción de Agencia en 3 Idiomas",
      val2Desc: "Sin coordinar tres creadores distintos. Un guión aprobado se adapta de forma nativa a alemán, inglés y español con producción 4K.",
      val3Title: "Diseñado para Apps, SaaS y Marcas Digitales",
      val3Desc: "Lanzamiento en 48-72 horas para software, apps móviles, eSIM, VPN, educación, streaming y marcas globales sin retrasos de envío.",
      packagesEyebrow: "PAQUETES DE COLABORACIÓN",
      packagesTitle: "Tarifas Transparentes para Primeros Socios",
      packagesLead: "Pensado para eliminar el riesgo inicial. Prueba en un mercado, despliega en tres idiomas o patrocina un documental en Curious Earth.",
      pkg1Tier: "Prueba en 1 Mercado",
      pkg1Name: "Piloto de Un Mercado",
      pkg1Badge: "Tarifa Piloto",
      pkg1MicroNote: "Micro-prueba de formato único o creativo de 15s desde EUR 95.",
      pkg1F1: "1 Reel editorial 4K a medida (DE, EN o ES)",
      pkg1F2: "Story con enlace directo y seguimiento UTM",
      pkg1F3: "30 días de código Spark Ads / Paid Usage incluido",
      pkg1F4: "Storyboard de concepto en 24h antes de producir",
      pkg2Ribbon: "Más Popular · 3 Mercados",
      pkg2Tier: "Lanzamiento Global",
      pkg2Name: "Tri-Continental 3 en 1",
      pkg2Badge: "Tarifa Primeros 3 Casos",
      pkg2MicroNote: "Los 3 idiomas + TikTok en español + YouTube Shorts en inglés en un solo brief.",
      pkg2F1: "Lanzamiento nativo en Instagram DE, EN y ES",
      pkg2F2: "Incluye publicación en TikTok ES y YouTube Shorts EN",
      pkg2F3: "30 días de derechos Meta Partnership y Spark Ads",
      pkg2F4: "Informe completo de rendimiento a los 7 días",
      pkg3Tier: "Rendimiento / Documental",
      pkg3Name: "Híbrido o Mid-Roll Curious Earth",
      pkg3Badge: "Producción Garantizada",
      pkg3Plus: "+ 15-20%",
      pkg3MicroNote: "Base fija + comisión para SaaS/Apps, o propuesta a medida para mid-rolls de 60-90s en Curious Earth.",
      pkg3F1: "Tarifa base fija para cubrir la producción 4K",
      pkg3F2: "Enlace medible o código de descuento exclusivo",
      pkg3F3: "Opción de integración 60-90s en Curious Earth",
      pkg3F4: "Sin publicaciones puramente gratuitas de afiliado",
      pkgCta: "Elegir Este Paquete",
      guaranteeTitle: "Garantía Make-Good Sin Riesgo",
      guaranteeDesc: "Si una integración queda por debajo de nuestra mediana de los últimos 10 Reels en 30 días, incluimos una segunda integración o +30 días extra de Ad Code sin costo adicional.",
      payoutTitle: "Pagos Globales y Facturación",
      payoutDesc: "Cobros flexibles por SEPA / Transferencia (IBAN), Wise, Payoneer o Cripto (USDC/USDT). Acuerdo y factura disponibles bajo solicitud.",
      shippingTitle: "Prioridad Digital y Política de Aduanas",
      shippingDesc: "Apps y servicios digitales se lanzan en 48-72h. Productos físicos hacia Türkiye solo con aduanas pagadas por la marca (DDP) o distribución local.",
      contactEyebrow: "MESA DIRECTA DE ALIANZAS",
      contactTitle: "Recibe un Concepto de 15s en 24 Horas",
      contactLead: "Cuéntanos sobre tu marca y mercado objetivo. Te enviaremos una propuesta narrativa sin compromiso.",
      directEmailLabel: "Correo Directo de Alianzas",
      copyBtn: "Copiar",
      copiedBtn: "Copiado",
      step1: "Concepto en 24h",
      step2: "Aprobación",
      step3: "Lanzamiento",
      formBrand: "Marca / Empresa",
      formPackage: "Paquete Preferido",
      formMarket: "Mercado Objetivo",
      formGoal: "Objetivo de Campaña (Opcional)",
      formSubmit: "Abrir Correo Prellenado",
      optGlobal: "Tri-Continental 3 en 1 (EUR 195 / $210)",
      optPilot: "Piloto de Un Mercado (EUR 120 / $129)",
      optHybrid: "Híbrido Base + Comisión (EUR 120 + 15-20%)",
      optCuriousEarth: "Curious Earth YouTube Mid-Roll (60-90s)",
      optCustom: "Campaña a Medida / Spec-Ad",
      footerCopy: "Red Multilingüe 100% Orgánica de Ciencia y Documentales",
      watchLink: "Ver video ->",
      followersLbl: "Seguidores",
      liveViewsLbl: "Vistas 30d",
      sharesLbl: "Compartidos 30d",
      femaleLbl: "Mujeres",
      maleLbl: "Hombres",
      ageCoreLbl: "Compradores (25-54)",
      ageTotalLbl: "Adultos totales (25+)",
      peakDatasetLbl: "Capacidad Pico Mensual (M)",
      liveDatasetLbl: "Volumen Activo Actual (M)",
      trSoonBadge: "Próximamente",
      trSoonTitle: "Red en Turco",
      trSoonDesc: "Nuestro nuevo canal de ciencia y naturaleza en turco está en fase de crecimiento inicial y pronto abrirá a marcas."
    },
    tr: {
      brandSubtitle: "Çok Dilli Bilim, Doğa & Belgesel Stüdyosu",
      navChannels: "Kanallar",
      navCuriousEarth: "Curious Earth",
      navAnalytics: "Analitik",
      navShowcase: "Örnekler",
      navPackages: "İş Birliği",
      navContact: "İletişim",
      navCta: "Teklif Al",
      organicTag: "%100 Organik Editoryal Yayın Ağı",
      heroTitle: "Merak sınır tanımaz. <em>Markanız da tanımasın.</em>",
      heroLead: "Almanca, İngilizce ve İspanyolca dillerinde Instagram, TikTok ve YouTube üzerinden %96+ 25 yaş üstü alım gücü yüksek yetişkin kitleye ulaşan tek merkezli 4K belgesel ve kısa video prodüksiyon ağı.",
      chipDach: "DACH (DE/AT/CH)",
      chipAnglo: "ABD & İngiltere",
      chipEs: "İspanya & LATAM",
      chipTr: "Türkiye · Yakında",
      heroCtaPrimary: "15 Saniyelik Konsept İste",
      heroCtaSecondary: "Curious Earth'ü İncele",
      founderTitle: "Kurucu & Kreatif Direktör",
      organicShort: "%100 Organik",
      stripAudience: "Toplam Kitle",
      stripPeak: "Aylık Zirve",
      stripMarkets: "Aktif Pazarlar",
      kpi1Label: "Toplam Organik Kitle",
      kpi2Label: "Aylık Zirve Erişim",
      kpi2Sub: "Tek başına Almanca DACH kanalında aylık 13M+ zirve",
      kpi3Label: "Aktif Çoklu Platform İzlenme",
      kpi4Label: "Yetişkin Alım Gücü (25+)",
      kpi4Sub: "%95,7 DACH Tier-1 · %65,1 ABD/UK/CA/AU",
      channelsEyebrow: "KISA VİDEO AĞI",
      channelsTitle: "Üç Aktif Küresel Pazar. Büyüyen Türkçe Ağ.",
      channelsLead: "Her dil merkezi kendi Instagram, TikTok veya YouTube Shorts kitlesini tek çatıda birleştirir. Veriler her gün otomatik senkronlanır.",
      ceEyebrow: "AMİRAL GEMİSİ YOUTUBE BELGESEL KANALI",
      ceDesc: "Yüksek izlenme süresine sahip 8-15 dakikalık sinematik bilim, mühendislik ve doğa belgeselleri. 60-90 saniyelik özel mid-roll marka entegrasyonları ve 10 dilde küresel dublaj erişimi için idealdir.",
      ceSubsLbl: "Abone",
      ceViewsLbl: "Toplam İzlenme",
      ceVideosLbl: "Yayınlanan Video",
      ceDubTag: "10 Dilde Dublaj",
      ceTag1: "60-90 sn Özel Mid-Roll",
      ceTag2: "Belgesel + Köprü Shorts",
      ceTag3: "ABD & Küresel Tier-1 Kitle",
      ceCta: "Curious Earth Bölümüne Sponsor Ol",
      ceWatchBtn: "YouTube Kanalını Gör ->",
      ceChartTitle: "30 Günlük Patlama Eğrisi",
      analyticsEyebrow: "KİTLE İSTİHBARATI",
      analyticsTitle: "Canlı Coğrafya, Büyüme ve Demografi",
      analyticsLead: "Kısa video keşfi doğal olarak viral dalgalar halinde ilerler. Hem canlı güncel verilerimizi hem de kanıtlanmış zirve kapasitemizi şeffaflıkla sunuyoruz.",
      geoPanelTitle: "Pazarlara Göre Ülke Dağılımı",
      geoPanelSub: "Ülke oranlarını incelemek için pazar seçin",
      demoChartTitle: "Yaş ve Cinsiyet Profili",
      demoChartSub: "Yüksek alım gücüne sahip yetişkin kitle (25+)",
      age25Short: "25+ Yaş",
      reachChartTitle: "Viral Zirve Kapasitesi vs. Canlı Hacim",
      reachChartSub: "Her pazarın kanıtlanmış aylık zirve erişimi ve güncel hacmi (milyon)",
      peakNoteTag: "Zirve 30M+ · Canlı Senkron",
      ytChartTitle: "YouTube Shorts (EN) İvmesi",
      showcaseEyebrow: "EDİTORYAL VİTRİN",
      showcaseTitle: "Markaların Güvendiği Yüksek Tutunma Oranlı Anlatım",
      filterAll: "Tüm Pazarlar",
      val1Title: "Reklama Hazır (Whitelisting & Spark Ads)",
      val1Desc: "Her pakette 30 günlük reklam kullanım hakkı / Ad Code bulunur; performans ekibiniz kazanan videoları doğrudan Meta ve TikTok Reklam Yöneticisi'nde ölçekleyebilir.",
      val2Title: "3 Dilde Sıfır Ajans Sürtünmesi",
      val2Desc: "Üç farklı içerik üreticisiyle uğraşmaya son. Onaylanan tek senaryo 4K stüdyo kalitesiyle Almanca, İngilizce ve İspanyolca'ya doğal uyarlanır.",
      val3Title: "Dijital Ürün, SaaS, Uygulama & Küresel Markalar İçin",
      val3Desc: "Mobil uygulama, yazılım, eSIM, VPN, eğitim, belgesel ve teknoloji markaları için kargo beklemeden 48-72 saatte hızlı yayın.",
      packagesEyebrow: "İŞ BİRLİĞİ PAKETLERİ",
      packagesTitle: "Şeffaf İlk İş Ortağı Pilot Tarifeleri",
      packagesLead: "İlk kampanyadaki riski sıfırlamak için tasarlandı. Tek pazarda test edin, 3 dilde eşzamanlı çıkın veya Curious Earth belgesel bölümüne sponsor olun.",
      pkg1Tier: "Tek Pazar Testi",
      pkg1Name: "Tek Pazar Pilotu",
      pkg1Badge: "İlk İş Ortağı Pilotu",
      pkg1MicroNote: "Tek format mikro test veya 15 sn reklam kreatifi EUR 95'ten başlar.",
      pkg1F1: "1 özel 4K editoryal Reel (DE, EN veya ES)",
      pkg1F2: "UTM takipli doğrudan link Story karesi",
      pkg1F3: "30 günlük Paid Usage / Spark Ads kodu dâhil",
      pkg1F4: "Prodüksiyon öncesi 24 saatte konsept taslağı",
      pkg2Ribbon: "En Popüler · 3 Pazar",
      pkg2Tier: "Küresel Lansman",
      pkg2Name: "Tri-Continental 3'ü 1 Arada",
      pkg2Badge: "İlk 3 Vaka Çalışması Tarifesi",
      pkg2MicroNote: "3 dil + İspanyolca TikTok + İngilizce YouTube Shorts tek brief ile yayında.",
      pkg2F1: "DE, EN ve ES Instagram hesaplarında eşzamanlı yayın",
      pkg2F2: "İspanyolca TikTok ve İngilizce YouTube Shorts dâhil",
      pkg2F3: "30 günlük Meta Partnership & Spark Ads kullanım hakkı",
      pkg2F4: "Yayın sonrası 7 günlük detaylı performans raporu",
      pkg3Tier: "Performans / Belgesel",
      pkg3Name: "Hibrit veya Curious Earth Mid-Roll",
      pkg3Badge: "Garantili Prodüksiyon",
      pkg3Plus: "+ %15-20",
      pkg3MicroNote: "SaaS/Uygulamalar için sabit taban + komisyon veya Curious Earth 60-90 sn belgesel entegrasyonu.",
      pkg3F1: "4K prodüksiyonu güvenceye alan sabit taban ücret",
      pkg3F2: "Takipli referans linki veya özel indirim kodu",
      pkg3F3: "Opsiyonel 60-90 sn Curious Earth YouTube entegrasyonu",
      pkg3F4: "Ücretsiz salt affiliate paylaşımı yapılmaz",
      pkgCta: "Bu Paketi Seç",
      guaranteeTitle: "Risksiz Make-Good Performans Tamponu",
      guaranteeDesc: "Sponsorlu bir video 30 gün içinde son 10 Reel medyan izlenmemizin altında kalırsa, ek ücret almadan ücretsiz tamamlayıcı entegrasyon veya +30 gün ücretsiz Ad Code uzatması sağlıyoruz.",
      payoutTitle: "Küresel Ödeme & Faturalandırma",
      payoutDesc: "SEPA / Havale (IBAN), Wise, Payoneer veya Kripto (USDC/USDT) ile esnek ödeme. Talep üzerine sözleşme ve fatura sağlanır.",
      shippingTitle: "Dijital Öncelik ve Gümrük Politikası",
      shippingDesc: "Dijital uygulama ve servisler 48-72 saatte yayına girer. Türkiye'ye fiziksel ürün kargosu yalnız gümrük/vergi marka tarafından ödenirse (DDP) veya yerel distribütörle kabul edilir.",
      contactEyebrow: "DOĞRUDAN İŞ BİRLİĞİ MASASI",
      contactTitle: "24 Saatte Markanıza Özel 15 Saniyelik Konsept",
      contactLead: "Markanızı ve hedef pazarınızı yazın; hiçbir taahhüt olmadan özel belgesel entegrasyon fikrinizi gönderelim.",
      directEmailLabel: "Doğrudan Sponsorluk E-postası",
      copyBtn: "Kopyala",
      copiedBtn: "Kopyalandı",
      step1: "24 Saatte Konsept",
      step2: "Taslak Onayı",
      step3: "Çoklu Pazar Yayını",
      formBrand: "Marka / Şirket Adı",
      formPackage: "Tercih Edilen Paket",
      formMarket: "Hedef Pazar",
      formGoal: "Kampanya Hedefi (Opsiyonel)",
      formSubmit: "Hazır E-posta Taslağını Aç",
      optGlobal: "Tri-Continental 3'ü 1 Arada (EUR 195 / $210)",
      optPilot: "Tek Pazar Pilotu (EUR 120 / $129)",
      optHybrid: "Hibrit Taban + Komisyon (EUR 120 + %15-20)",
      optCuriousEarth: "Curious Earth YouTube Mid-Roll (60-90 sn)",
      optCustom: "Özel Kampanya / Spec-Ad",
      footerCopy: "%100 Organik Çok Dilli Bilim & Belgesel Ağı",
      watchLink: "İçeriği gör ->",
      followersLbl: "Takipçi",
      liveViewsLbl: "30G İzlenme",
      sharesLbl: "30G Paylaşım",
      femaleLbl: "Kadın",
      maleLbl: "Erkek",
      ageCoreLbl: "Ana Alıcı Kitle (25-54)",
      ageTotalLbl: "Yetişkin Toplam (25+)",
      peakDatasetLbl: "Aylık Zirve Kapasitesi (M)",
      liveDatasetLbl: "Canlı Çoklu Platform Hacmi (M)",
      trSoonBadge: "Yakında",
      trSoonTitle: "Türkçe Yayın Ağı",
      trSoonDesc: "Yeni açılan Türkçe bilim ve doğa ağımız büyüme aşamasında. Kısa süre içinde marka iş birliklerine açılacak."
    }
  };

  let state = {
    lang: "en",
    market: "de",
    filter: "all",
    data: null,
    charts: {}
  };

  function fmtNum(n) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "-";
    return new Intl.NumberFormat("en-US").format(Math.round(Number(n)));
  }

  function fmtCompact(n) {
    if (n === null || n === undefined || Number.isNaN(Number(n))) return "-";
    const v = Number(n);
    if (v >= 1000000) return (v / 1000000).toFixed(2).replace(/\.00$/, "") + "M";
    if (v >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(Math.round(v));
  }

  function flagHtml(code) {
    return `<span class="flag-slot" aria-hidden="true">${FLAGS[code] || ""}</span>`;
  }

  function hydrateStaticFlags() {
    document.querySelectorAll(".flag-slot[data-flag]").forEach((el) => {
      const code = el.getAttribute("data-flag");
      if (FLAGS[code]) el.innerHTML = FLAGS[code];
    });
  }

  function detectLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase();
    if (I18N[q]) return q;
    const saved = localStorage.getItem("dh_kit_lang");
    if (I18N[saved]) return saved;
    return "en";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("dh_kit_theme", theme);
    if (state.data) renderCharts();
  }

  function initTheme() {
    const saved = localStorage.getItem("dh_kit_theme");
    applyTheme(saved === "light" ? "light" : "dark");
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme");
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }
  }

  function applyTranslations() {
    const dict = I18N[state.lang] || I18N.en;
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.innerHTML = dict[key];
    });
    document.querySelectorAll(".lang-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === state.lang);
    });
  }

  function getYouTubeChannel(data, key, defaults) {
    const yt = (data && data.youtube && data.youtube[key]) || {};
    return {
      handle: yt.handle || defaults.handle,
      url: yt.url || defaults.url,
      subscribers: Number(yt.subscribers || defaults.subscribers),
      total_views: Number(yt.total_views || defaults.total_views),
      videos: Number(yt.videos || defaults.videos),
      views_30d: Number(yt.views_30d || defaults.views_30d),
      subs_gained_30d: Number(yt.subs_gained_30d || defaults.subs_gained_30d),
      daily_30d: Array.isArray(yt.daily_30d) && yt.daily_30d.length ? yt.daily_30d : defaults.daily_30d
    };
  }

  function getYouTubeEn(data) {
    return getYouTubeChannel(data, "iamdogukanhakan", {
      handle: "@iamdogukanhakan",
      url: "https://www.youtube.com/@iamdogukanhakan",
      subscribers: 4910,
      total_views: 2489242,
      videos: 342,
      views_30d: 39685,
      subs_gained_30d: 80,
      daily_30d: [
        { date: "2026-10-28", views: 2450575 },
        { date: "2026-11-04", views: 2452125 },
        { date: "2026-11-10", views: 2459016 },
        { date: "2026-11-14", views: 2468506 },
        { date: "2026-11-20", views: 2472775 },
        { date: "2026-11-27", views: 2489242 }
      ]
    });
  }

  function getCuriousEarth(data) {
    return getYouTubeChannel(data, "curious_earth1", {
      handle: "@curious_earth1",
      url: "https://www.youtube.com/@curious_earth1",
      subscribers: 2120,
      total_views: 2077254,
      videos: 145,
      views_30d: 1995427,
      subs_gained_30d: 1971,
      daily_30d: [
        { date: "2026-10-28", views: 85542 },
        { date: "2026-11-01", views: 219218 },
        { date: "2026-11-04", views: 479418 },
        { date: "2026-11-07", views: 661934 },
        { date: "2026-11-10", views: 813007 },
        { date: "2026-11-14", views: 1069360 },
        { date: "2026-11-17", views: 1268848 },
        { date: "2026-11-20", views: 1510463 },
        { date: "2026-11-24", views: 1872697 },
        { date: "2026-11-27", views: 2077254 }
      ]
    });
  }

  function renderSummary() {
    const d = state.data;
    const ig = d.instagram || {};
    const tt = (d.tiktok && d.tiktok.destellodogukan) || { takipci: 9500, goruntulenme_dalga: 7400000 };
    const ytEn = getYouTubeEn(d);
    const ce = getCuriousEarth(d);
    const peaks = d.peak_benchmarks || { network_monthly_peak: 30000000, de_monthly_peak: 13000000 };

    const igFollowers = (ig.weltgeistdogukan?.takipci || 0) + (ig.destellodogukan?.takipci || 0) + (ig.iamdogukanhakan?.takipci || 0);
    const ytTotalSubs = ytEn.subscribers + ce.subscribers;
    const combined = igFollowers + (tt.takipci || 0) + ytTotalSubs;
    const igViews30 = (ig.weltgeistdogukan?.icerik_goruntulenme_30g || 0) + (ig.destellodogukan?.icerik_goruntulenme_30g || 0) + (ig.iamdogukanhakan?.icerik_goruntulenme_30g || 0);
    const ytTotalViews = ytEn.total_views + ce.total_views;
    const footprint = igViews30 + (tt.goruntulenme_dalga || 0) + ytTotalViews;

    const dateStr = d.summary?.tarih || d.generated_at || "2026-11-27";
    document.getElementById("liveDateStamp").textContent = `Live Sync: ${dateStr}`;
    document.getElementById("heroStripAudience").textContent = `${fmtCompact(combined)}+`;
    document.getElementById("heroStripPeak").textContent = `${fmtCompact(peaks.network_monthly_peak)}+`;
    document.getElementById("kpiCombined").textContent = fmtNum(combined);
    document.getElementById("kpiCombinedFoot").textContent = `IG ${fmtCompact(igFollowers)} · TikTok ${fmtCompact(tt.takipci)} · YouTube ${fmtCompact(ytTotalSubs)}`;
    document.getElementById("kpiPeak").textContent = `${fmtCompact(peaks.network_monthly_peak)}+`;
    document.getElementById("kpiFootprint").textContent = `${fmtCompact(footprint)}+`;
    document.getElementById("kpiFootprintFoot").textContent = `IG 30d ${fmtCompact(igViews30)} · TikTok ${fmtCompact(tt.goruntulenme_dalga)} · YouTube ${fmtCompact(ytTotalViews)}`;

    // Curious Earth KPIs
    document.getElementById("ceSubs").textContent = `${fmtNum(ce.subscribers)}+`;
    document.getElementById("ceSubsDelta").textContent = `+${fmtNum(ce.subs_gained_30d)} / 30d`;
    document.getElementById("ceViews").textContent = `${fmtCompact(ce.total_views)}+`;
    document.getElementById("ceViewsDelta").textContent = `+${fmtCompact(ce.views_30d)} / 30d`;
    document.getElementById("ceVideos").textContent = fmtNum(ce.videos);
    const ceSub = document.getElementById("ceChartSub");
    if (ceSub) {
      ceSub.textContent = state.lang === "tr"
        ? `30 günde 85.5K'dan ${fmtCompact(ce.total_views)} izlenmeye (+${fmtNum(ce.subs_gained_30d)} abone)`
        : `85.5K to ${fmtCompact(ce.total_views)} views in 30 days (+${fmtNum(ce.subs_gained_30d)} subscribers)`;
    }

    const ytSubEl = document.getElementById("ytChartSub");
    if (ytSubEl) {
      ytSubEl.textContent = `${fmtNum(ytEn.subscribers)} subs · ${fmtCompact(ytEn.total_views)} lifetime views · +${fmtCompact(ytEn.views_30d)} last 30d`;
    }

    const foot = document.getElementById("dataFootnote");
    if (foot) {
      foot.textContent = state.lang === "tr"
        ? `Resmi canlı veri (${dateStr}) · Instagram ve YouTube günlük otomatik senkron.`
        : `Official live snapshot (${dateStr}) · Automated daily sync across Instagram & YouTube.`;
    }
  }

  function renderChannels() {
    const grid = document.getElementById("channelGrid");
    if (!grid) return;
    const d = state.data;
    const dict = I18N[state.lang] || I18N.en;
    const de = d.instagram?.weltgeistdogukan || {};
    const es = d.instagram?.destellodogukan || {};
    const en = d.instagram?.iamdogukanhakan || {};
    const tt = d.tiktok?.destellodogukan || { takipci: 9500, goruntulenme_dalga: 7400000, paylasim: 51000, url: "https://www.tiktok.com/@destellodogukan" };
    const ytEn = getYouTubeEn(d);

    const enCombinedFollowers = (en.takipci || 0) + ytEn.subscribers;
    const enCombinedViews = (en.icerik_goruntulenme_30g || 0) + ytEn.total_views;

    const activeCards = [
      {
        accent: "var(--accent-de)",
        flags: ["DE", "AT", "CH"],
        platform: "Instagram · German DACH",
        handle: "@weltgeistdogukan",
        market: "95.7% DACH (Germany 82.3%, Austria 8.0%, Switzerland 5.4%)",
        links: [{ label: "Instagram ->", url: "https://www.instagram.com/weltgeistdogukan/" }],
        m1: [fmtNum(de.takipci), dict.followersLbl],
        m2: [fmtCompact(de.icerik_goruntulenme_30g), dict.liveViewsLbl],
        m3: [fmtCompact(de.paylasim_30g), dict.sharesLbl],
        footLeft: "97% aged 25+ · 63.9% female",
        footRight: "Peak: 13M+ / mo"
      },
      {
        accent: "var(--accent-es)",
        flags: ["ES", "MX", "AR", "CO"],
        platform: "Instagram + TikTok · Spanish Dual Engine",
        handle: "@destellodogukan",
        market: "Spain & Latin America dual-platform drop (IG + TikTok)",
        links: [
          { label: "IG ->", url: "https://www.instagram.com/destellodogukan/" },
          { label: "TikTok ->", url: tt.url || "https://www.tiktok.com/@destellodogukan" }
        ],
        m1: [fmtNum((es.takipci || 0) + (tt.takipci || 0)), `${dict.followersLbl} (IG+TT)`],
        m2: [fmtCompact(tt.goruntulenme_dalga), "TikTok Wave"],
        m3: [fmtCompact((es.paylasim_30g || 0) + (tt.paylasim || 0)), dict.sharesLbl],
        footLeft: `IG ${fmtCompact(es.takipci)} + TikTok ${fmtCompact(tt.takipci)} (95% FYP)`,
        footRight: "Dual-Platform Drop"
      },
      {
        accent: "var(--accent-en)",
        flags: ["US", "GB", "CA", "AU"],
        platform: "Instagram + YouTube Shorts · US & Anglo",
        handle: "@iamdogukanhakan",
        market: "51.4% Direct US · 65.1% Anglo Tier-1 (Instagram + YouTube Shorts)",
        links: [
          { label: "IG ->", url: "https://www.instagram.com/iamdogukanhakan/" },
          { label: "YouTube ->", url: ytEn.url }
        ],
        m1: [fmtNum(enCombinedFollowers), `${dict.followersLbl} (IG+YT)`],
        m2: [fmtCompact(enCombinedViews), "IG 30d + YT Views"],
        m3: [fmtCompact(en.paylasim_30g), dict.sharesLbl],
        footLeft: `IG ${fmtCompact(en.takipci)} + YT Shorts ${fmtCompact(ytEn.subscribers)} (${fmtCompact(ytEn.total_views)} views)`,
        footRight: "Dual-Platform Anglo"
      }
    ];

    const htmlActive = activeCards.map((c) => `
      <article class="channel-card" style="--card-accent:${c.accent}">
        <div class="ch-head">
          <div class="ch-title-wrap">
            <div class="ch-flags">
              ${c.flags.map(flagHtml).join("")}
              <span class="ch-platform-tag">${c.platform}</span>
            </div>
            <div class="ch-handle">${c.handle}</div>
            <div class="ch-market">${c.market}</div>
          </div>
          <div class="ch-links-group">
            ${c.links.map((l) => `<a class="ch-link" href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`).join("")}
          </div>
        </div>
        <div class="ch-metrics">
          <div class="ch-metric"><strong class="mono">${c.m1[0]}</strong><span>${c.m1[1]}</span></div>
          <div class="ch-metric"><strong class="mono">${c.m2[0]}</strong><span>${c.m2[1]}</span></div>
          <div class="ch-metric"><strong class="mono">${c.m3[0]}</strong><span>${c.m3[1]}</span></div>
        </div>
        <div class="ch-foot">
          <span>${c.footLeft}</span>
          <span class="ch-peak-badge mono">${c.footRight}</span>
        </div>
      </article>
    `).join("");

    // 4th card: Turkish Hub (Blurred / Coming Soon across all languages)
    const trSoonCard = `
      <article class="channel-card channel-card-soon" style="--card-accent:#e30a17" aria-label="${dict.trSoonTitle} - ${dict.trSoonBadge}">
        <div class="ch-blur-layer" aria-hidden="true">
          <div class="ch-head">
            <div class="ch-title-wrap">
              <div class="ch-flags">
                ${flagHtml("TR")}
                <span class="ch-platform-tag">Instagram + TikTok + YouTube · Türkiye</span>
              </div>
              <div class="ch-handle">${dict.trSoonTitle}</div>
              <div class="ch-market">Türkiye &amp; Turkish-speaking science &amp; nature community</div>
            </div>
          </div>
          <div class="ch-metrics">
            <div class="ch-metric"><strong class="mono">25,000+</strong><span>${dict.followersLbl}</span></div>
            <div class="ch-metric"><strong class="mono">1.80M+</strong><span>${dict.liveViewsLbl}</span></div>
            <div class="ch-metric"><strong class="mono">18.4K</strong><span>${dict.sharesLbl}</span></div>
          </div>
          <div class="ch-foot">
            <span>Instagram · TikTok · YouTube Shorts</span>
            <span class="ch-peak-badge mono">2027 Launch</span>
          </div>
        </div>
        <div class="ch-soon-overlay">
          <span class="soon-pill">${flagHtml("TR")}<span>${dict.trSoonBadge}</span></span>
          <strong>${dict.trSoonTitle}</strong>
          <p>${dict.trSoonDesc}</p>
        </div>
      </article>
    `;

    grid.innerHTML = htmlActive + trSoonCard;
  }

  function renderGeographyAndDemographics() {
    const demo = state.data.demographics || {};
    const dict = I18N[state.lang] || I18N.en;
    const m = state.market;
    const banner = document.getElementById("geoSummaryBanner");
    const barsEl = document.getElementById("geoBars");
    const ageEl = document.getElementById("ageBars");
    const tagEl = document.getElementById("demoMarketTag");
    const centerEl = document.getElementById("donutCenterVal");

    let rows = [];
    let summary = "";
    let female = 63.9;
    let male = 36.1;
    let age25Plus = 97.0;
    let age2554 = 63.9;

    if (m === "de") {
      const de = demo.de || {};
      rows = [
        { code: "DE", name: state.lang === "tr" ? "Almanya" : (de.countries?.[0]?.name?.[state.lang] || "Germany"), pct: 82.3 },
        { code: "AT", name: state.lang === "tr" ? "Avusturya" : (state.lang === "de" ? "Österreich" : "Austria"), pct: 8.0 },
        { code: "CH", name: state.lang === "tr" ? "İsviçre" : (de.countries?.[2]?.name?.[state.lang] || "Switzerland"), pct: 5.4 }
      ];
      summary = state.lang === "tr"
        ? "%95,7 oranında DACH Tier-1 ekonomilerinde yoğunlaşmış kitle (Almanya, Avusturya, İsviçre)."
        : "95.7% concentrated in DACH Tier-1 economies (Germany, Austria, Switzerland).";
      female = de.gender_female || 63.9;
      male = de.gender_male || 36.1;
      age25Plus = de.age_25_plus || 97.0;
      age2554 = de.age_25_54 || 63.9;
      tagEl.textContent = `DACH · ${age25Plus}% 25+`;
    } else if (m === "en") {
      const en = demo.en || {};
      rows = [
        { code: "US", name: state.lang === "tr" ? "ABD" : (en.countries?.[0]?.name?.[state.lang] || "United States"), pct: 51.4 },
        { code: "GB", name: state.lang === "tr" ? "Birleşik Krallık" : (state.lang === "de" ? "Großbritannien" : "United Kingdom"), pct: 5.9 },
        { code: "CA", name: state.lang === "tr" ? "Kanada" : (en.countries?.[2]?.name?.[state.lang] || "Canada"), pct: 4.1 },
        { code: "AU", name: state.lang === "tr" ? "Avustralya" : (en.countries?.[3]?.name?.[state.lang] || "Australia"), pct: 3.7 }
      ];
      summary = state.lang === "tr"
        ? "%51,4 doğrudan ABD merkezli olmak üzere %65,1 Tier-1 İngilizce konuşan alıcı kitle."
        : "65.1% Tier-1 English-speaking markets led by 51.4% direct United States reach.";
      female = en.gender_female || 60.7;
      male = en.gender_male || 39.3;
      age25Plus = en.age_25_plus || 96.8;
      age2554 = en.age_25_54 || 64.0;
      tagEl.textContent = `ANGLO · ${age25Plus}% 25+`;
    } else {
      const es = demo.es || {};
      rows = [
        { code: "MX", name: state.lang === "tr" ? "Meksika" : "Mexico", pct: 26.0 },
        { code: "ES", name: state.lang === "tr" ? "İspanya" : (state.lang === "de" ? "Spanien" : state.lang === "es" ? "España" : "Spain"), pct: 22.0 },
        { code: "AR", name: state.lang === "tr" ? "Arjantin" : "Argentina", pct: 18.0 },
        { code: "CO", name: state.lang === "tr" ? "Kolombiya" : "Colombia", pct: 16.0 },
        { code: "CL", name: state.lang === "tr" ? "Şili" : "Chile", pct: 11.0 }
      ];
      summary = state.lang === "tr"
        ? "%95 organik TikTok FYP dalgasıyla desteklenen yüksek etkileşimli İspanya ve Latin Amerika ağı."
        : "High-virality Spain & LATAM network reinforced by 95% FYP organic TikTok discovery.";
      female = 36.0;
      male = 64.0;
      age25Plus = es.age_25_plus || 96.0;
      age2554 = es.age_25_54 || 65.1;
      tagEl.textContent = `ES/LATAM · ${age25Plus}% 25+`;
    }

    banner.textContent = summary;
    barsEl.innerHTML = rows.map((r) => `
      <div class="geo-row">
        <div class="geo-row-head">
          <span class="geo-country">${flagHtml(r.code)}<span>${r.name}</span></span>
          <strong class="mono">${r.pct.toFixed(1)}%</strong>
        </div>
        <div class="geo-track">
          <div class="geo-fill" style="width:${Math.min(100, r.pct)}%"></div>
        </div>
      </div>
    `).join("");

    centerEl.textContent = `${age25Plus.toFixed(0)}%`;
    ageEl.innerHTML = `
      <div class="geo-row">
        <div class="geo-row-head"><span>${dict.ageTotalLbl}</span><strong class="mono">${age25Plus.toFixed(1)}%</strong></div>
        <div class="geo-track"><div class="geo-fill" style="width:${age25Plus}%"></div></div>
      </div>
      <div class="geo-row">
        <div class="geo-row-head"><span>${dict.ageCoreLbl}</span><strong class="mono">${age2554.toFixed(1)}%</strong></div>
        <div class="geo-track"><div class="geo-fill" style="width:${age2554}%"></div></div>
      </div>
      <div class="geo-row">
        <div class="geo-row-head"><span>${dict.femaleLbl} / ${dict.maleLbl}</span><strong class="mono">${female.toFixed(1)}% / ${male.toFixed(1)}%</strong></div>
        <div class="geo-track"><div class="geo-fill" style="width:${female}%"></div></div>
      </div>
    `;

    renderGenderChart(female, male);
  }

  function chartPalette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      text: cs.getPropertyValue("--text-muted").trim() || "#a1a6b3",
      grid: cs.getPropertyValue("--border").trim() || "rgba(255,255,255,0.08)",
      gold: cs.getPropertyValue("--gold").trim() || "#d4af6a",
      de: cs.getPropertyValue("--accent-de").trim() || "#6aa2ff",
      en: cs.getPropertyValue("--accent-en").trim() || "#34c38f",
      yt: cs.getPropertyValue("--accent-yt").trim() || "#ef4444"
    };
  }

  function renderGenderChart(female, male) {
    if (typeof Chart === "undefined") return;
    const canvas = document.getElementById("genderChart");
    if (!canvas) return;
    const pal = chartPalette();
    const dict = I18N[state.lang] || I18N.en;
    if (state.charts.gender) state.charts.gender.destroy();
    state.charts.gender = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: [dict.femaleLbl, dict.maleLbl],
        datasets: [{
          data: [female, male],
          backgroundColor: [pal.gold, pal.de],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw}%` } }
        }
      }
    });
  }

  function renderCharts() {
    if (typeof Chart === "undefined" || !state.data) return;
    const pal = chartPalette();
    const dict = I18N[state.lang] || I18N.en;
    const ig = state.data.instagram || {};
    const tt = state.data.tiktok?.destellodogukan || { goruntulenme_dalga: 7400000 };
    const ytEn = getYouTubeEn(state.data);
    const ce = getCuriousEarth(state.data);
    const peaks = state.data.peak_benchmarks || { de_monthly_peak: 13000000, es_combined_peak: 9900000, en_combined_peak: 4200000 };

    // Curious Earth Breakout Chart
    const ceCanvas = document.getElementById("ceGrowthChart");
    if (ceCanvas) {
      if (state.charts.ce) state.charts.ce.destroy();
      const ceSeries = ce.daily_30d;
      state.charts.ce = new Chart(ceCanvas, {
        type: "line",
        data: {
          labels: ceSeries.map((p) => String(p.date).slice(-5)),
          datasets: [{
            label: "Curious Earth Views",
            data: ceSeries.map((p) => p.views),
            borderColor: pal.gold,
            backgroundColor: "rgba(212, 175, 106, 0.16)",
            fill: true,
            tension: 0.35,
            pointRadius: 3.5,
            pointBackgroundColor: pal.gold
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => ` ${fmtNum(ctx.raw)} views` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: pal.text, font: { size: 10 } } },
            y: {
              grid: { color: pal.grid },
              ticks: {
                color: pal.text,
                font: { size: 10 },
                maxTicksLimit: 5,
                callback: (v) => fmtCompact(v)
              }
            }
          }
        }
      });
    }

    // Peak vs Live Bar Chart
    const reachCanvas = document.getElementById("reachChart");
    if (reachCanvas) {
      if (state.charts.reach) state.charts.reach.destroy();
      const liveDe = Number(((ig.weltgeistdogukan?.icerik_goruntulenme_30g || 0) / 1e6).toFixed(2));
      const liveEs = Number((((ig.destellodogukan?.icerik_goruntulenme_30g || 0) + (tt.goruntulenme_dalga || 0)) / 1e6).toFixed(2));
      const liveEn = Number((((ig.iamdogukanhakan?.icerik_goruntulenme_30g || 0) + (ytEn.total_views || 0)) / 1e6).toFixed(2));

      state.charts.reach = new Chart(reachCanvas, {
        type: "bar",
        data: {
          labels: ["DACH (DE)", "Spain & LATAM (ES)", "US & Anglo (EN)"],
          datasets: [
            {
              label: dict.peakDatasetLbl,
              data: [
                Number((peaks.de_monthly_peak / 1e6).toFixed(1)),
                Number((peaks.es_combined_peak / 1e6).toFixed(1)),
                Number((peaks.en_combined_peak / 1e6).toFixed(1))
              ],
              backgroundColor: pal.gold,
              borderRadius: 6,
              barPercentage: 0.7
            },
            {
              label: dict.liveDatasetLbl,
              data: [liveDe, liveEs, liveEn],
              backgroundColor: pal.en,
              borderRadius: 6,
              barPercentage: 0.7
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: pal.text, boxWidth: 12, font: { size: 11 } }
            }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: pal.text, font: { size: 11 } } },
            y: {
              grid: { color: pal.grid },
              ticks: { color: pal.text, font: { size: 11 }, callback: (v) => `${v}M` }
            }
          }
        }
      });
    }

    // YouTube EN Shorts Momentum Chart
    const ytCanvas = document.getElementById("ytGrowthChart");
    if (ytCanvas) {
      if (state.charts.yt) state.charts.yt.destroy();
      const series = ytEn.daily_30d;
      state.charts.yt = new Chart(ytCanvas, {
        type: "line",
        data: {
          labels: series.map((p) => String(p.date).slice(-5)),
          datasets: [{
            label: "Total Views",
            data: series.map((p) => p.views),
            borderColor: pal.yt,
            backgroundColor: "rgba(239, 68, 68, 0.12)",
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: pal.yt
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => ` ${fmtNum(ctx.raw)} views` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: pal.text, font: { size: 10 } } },
            y: {
              grid: { color: pal.grid },
              ticks: {
                color: pal.text,
                font: { size: 10 },
                maxTicksLimit: 5,
                callback: (v) => (Number(v) / 1e6).toFixed(2) + "M"
              }
            }
          }
        }
      });
    }

    renderGeographyAndDemographics();
  }

  function renderShowcase() {
    const grid = document.getElementById("showcaseGrid");
    if (!grid) return;
    const dict = I18N[state.lang] || I18N.en;
    const ex = state.data.examples || {};
    const flagMap = { de: "DE", es: "ES", en: "US" };
    const langs = state.filter === "all" ? ["de", "es", "en"] : [state.filter];
    const exLang = state.lang === "tr" ? "en" : state.lang;

    const items = [];
    langs.forEach((lk) => {
      (ex[lk] || []).slice(0, state.filter === "all" ? 2 : 3).forEach((item) => {
        items.push({ lang: lk, ...item });
      });
    });

    grid.innerHTML = items.map((item) => `
      <article class="example-card">
        <div class="ex-top">
          <span class="ex-lang">${flagHtml(flagMap[item.lang])} ${item.lang.toUpperCase()} · ${item.format}</span>
          <span class="ex-badge">${item.metric_badge}</span>
        </div>
        <h3>${item.title?.[exLang] || item.title?.en || ""}</h3>
        <p>${item.summary?.[exLang] || item.summary?.en || ""}</p>
        <div class="ex-foot">
          <span class="ex-sec">${item.secondary_metric || ""}</span>
          <a class="ex-watch" href="${item.url}" target="_blank" rel="noopener">${dict.watchLink}</a>
        </div>
      </article>
    `).join("");
  }

  function wireInteractions() {
    document.querySelectorAll(".lang-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.getAttribute("data-lang");
        localStorage.setItem("dh_kit_lang", state.lang);
        const url = new URL(window.location.href);
        url.searchParams.set("lang", state.lang);
        window.history.replaceState({}, "", url.toString());
        applyTranslations();
        if (state.data) {
          renderSummary();
          renderChannels();
          renderShowcase();
          renderCharts();
        }
      });
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.market = btn.getAttribute("data-market");
        document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        if (state.data) renderGeographyAndDemographics();
      });
    });

    document.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.getAttribute("data-filter");
        document.querySelectorAll(".filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
        if (state.data) renderShowcase();
      });
    });

    document.querySelectorAll(".pkg-select-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-pkg");
        const mkt = btn.getAttribute("data-market");
        const sel = document.getElementById("pkgSelect");
        const mSel = document.getElementById("marketSelect");
        if (sel && val) sel.value = val;
        if (mSel && mkt) mSel.value = mkt;
      });
    });

    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const dict = I18N[state.lang] || I18N.en;
        try {
          await navigator.clipboard.writeText("collabs@dogukanhakan.com");
          copyBtn.textContent = dict.copiedBtn;
          setTimeout(() => { copyBtn.textContent = dict.copyBtn; }, 1800);
        } catch (e) {
          window.location.href = "mailto:collabs@dogukanhakan.com";
        }
      });
    }

    const form = document.getElementById("briefForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const brand = (document.getElementById("brandInput")?.value || "Our Brand").trim();
        const pkgSel = document.getElementById("pkgSelect");
        const pkgText = pkgSel ? pkgSel.options[pkgSel.selectedIndex].text : "Tri-Continental 3-in-1";
        const market = document.getElementById("marketSelect")?.value || "DE + EN + ES";
        const goal = (document.getElementById("goalInput")?.value || "Brand awareness and conversions").trim();
        const subject = `Partnership Brief: ${brand} x Dogukan Hakan (${state.lang.toUpperCase()})`;
        const body = [
          "Hi Dogukan,",
          "",
          `We reviewed your live media kit and would like a tailored integration concept for ${brand}.`,
          "",
          `- Package: ${pkgText}`,
          `- Target Market: ${market}`,
          `- Campaign Goal: ${goal}`,
          "",
          "Best regards,"
        ].join("\n");
        window.location.href = `mailto:collabs@dogukanhakan.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      });
    }
  }

  async function boot() {
    state.lang = detectLang();
    hydrateStaticFlags();
    initTheme();
    applyTranslations();
    wireInteractions();

    try {
      const resp = await fetch("./public_metrics.json?v=" + Date.now(), { cache: "no-store" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      state.data = await resp.json();
    } catch (err) {
      const fb = await fetch("./media_kit_fallback.json");
      state.data = await fb.json();
    }

    renderSummary();
    renderChannels();
    renderShowcase();
    if (typeof Chart !== "undefined") {
      renderCharts();
    } else {
      window.addEventListener("load", renderCharts, { once: true });
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
