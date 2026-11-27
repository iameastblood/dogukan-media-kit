(function () {
  "use strict";

  const PUBLIC_METRICS_URL = "./public_metrics.json";
  const CONTACT_EMAIL = "dogukanhakann@gmail.com";

  const state = {
    lang: "en",
    theme: "dark",
    showcaseFilter: "all",
    selectedPackage: "tricontinental",
    son: null,
    deep: null,
    dataOrigin: "fallback"
  };

  const I18N = {
    en: {
      brandSubtitle: "Multilingual Media Network",
      navChannels: "Channels",
      navDemographics: "Audience",
      navExamples: "Showcase",
      navPackages: "Packages",
      navContact: "Contact",
      navCta: "Request Concept",
      livePrefix: "Live Snapshot",
      organicBadge: "100% Organic Growth - Zero Bots",
      pipelineBadge: "DE + EN + ES + TikTok",
      heroTitle: "Multilingual Science & Nature Storytelling - 3 Continents, 1 Production Pipeline",
      heroLead: "High-retention editorial Reels, Carousels, and TikTok explainers built for thinking adults (96%+ aged 25+). One creative brief launches natively across DACH, the US/Anglo market, and Spain/LATAM.",
      heroCtaPrimary: "Request a 15-Second Concept",
      heroCtaSecondary: "See Starter Packages",
      kpiIgFollowersLabel: "Active IG Followers",
      kpiIgFollowersSub: "3 active IG hubs (100% organic)",
      kpiCombinedLabel: "Combined with TikTok",
      kpiCombinedSub: "Includes @destellodogukan TikTok",
      kpiViews30dLabel: "30-Day IG Content Views",
      kpiViews30dSub: "+ 7.4M TikTok viral wave (ES)",
      kpiEng30dLabel: "30-Day IG Interactions",
      kpiEng30dSub: "Likes, shares, saves & comments",
      channelsEyebrow: "LIVE CHANNEL ROSTER",
      channelsTitle: "Three Native Markets. Zero Agency Friction.",
      channelsLead: "Metrics pull automatically from our daily Instagram snapshot repository. Only active sales channels are listed below.",
      demoEyebrow: "AUDIENCE INTELLIGENCE",
      demoTitle: "Mature, High-Purchasing-Power Buyers",
      demoLead: "Over 96% of followers across our core hubs are adults aged 25+, filtered by curiosity-driven science and nature storytelling.",
      examplesEyebrow: "PROVEN PERFORMANCE",
      examplesTitle: "Flagship Content Showcase",
      examplesLead: "Direct links to our top-performing organic Reels and Carousels across German, Spanish, and English.",
      filterAll: "All Markets",
      whyEyebrow: "THE FACELESS ADVANTAGE",
      whyTitle: "Built for Brands That Demand Speed & Scale",
      whyLead: "Editorial documentary production removes creator ego and shipping delays while giving your team clean, ad-ready assets.",
      verticalsLabel: "Best-Fit Sectors:",
      packagesEyebrow: "CASE-STUDY ANCHOR PRICING",
      packagesTitle: "Low-Friction First Collaboration Packages",
      packagesLead: "Start with a single market pilot or launch natively across three continents at once. All packages include clear usage rights.",
      bufferBadge: "Make-Good Guarantee",
      bufferTitle: "Risk-Free Performance Buffer:",
      bufferBody: "If an integration underperforms our 10-Reel median within 30 days, we deliver a complimentary follow-up integration or +30 days of free Paid Ad Code extension.",
      physicalNoteTitle: "Note on physical products:",
      physicalNoteBody: "Digital-first workflow; physical hardware or gear is accepted only with DDP (customs prepaid) delivery or local Turkish distribution.",
      turnaroundTitle: "3-Step Turnaround",
      step1: "Concept in 24h",
      step2: "Draft Approval",
      step3: "Multi-Language Launch",
      payoutTitle: "Flexible Global Payouts",
      payoutBody: "Flexible global payouts: SEPA / Wire (IBAN), Wise, Payoneer or Crypto (USDC/USDT). Agreement & invoice provided.",
      contactEyebrow: "ONE-CLICK BRIEF",
      contactTitle: "Get a Custom 15-Second Visual Concept in 24 Hours",
      contactLead: "Pick your preferred package and target markets below. Clicking the button pre-fills an email directly to Dogukan Hakan with your selection.",
      labelPackage: "Selected Package",
      labelMarket: "Primary Target Market",
      labelBrand: "Brand / Product Name (optional)",
      brandPlaceholder: "e.g. NordVPN, EcoFlow, PetLab",
      btnSendEmail: "Open Pre-Filled Concept Email",
      btnCopyEmail: "Copy Email:",
      copiedMsg: "Copied dogukanhakann@gmail.com to clipboard.",
      footerTag: "100% Organic Multilingual Science & Nature Network",
      themeLight: "Light",
      themeDark: "Dark",
      statFollowers: "Followers",
      statViews30d: "30d Views",
      statViewers30d: "30d Viewers",
      statReach30d: "30d Reach",
      statLikes30d: "30d Likes",
      statShares30d: "30d Shares",
      statSaves30d: "30d Saves",
      visitIg: "Instagram Profile",
      visitTikTok: "TikTok Profile",
      watchExample: "Watch Post ->",
      selectPackageBtn: "Select This Package",
      recommendedBadge: "Recommended / Most Popular",
      sourceLiveNote: "Synced live from public_metrics.json",
      sourceFallbackNote: "Displayed from bundled snapshot",
      pkgSelectOptions: {
        pilot: "First-Partner Pilot: €120 / $129 (micro-test from €95)",
        tricontinental: "Tri-Continental 3-in-1: €195 / $210 (Case-Study Offer)",
        hybrid: "Hybrid Performance (€120 base + 15-20% commission)"
      },
      benefits: [
        { num: "01", title: "Zero Production Bottleneck", body: "No studio scheduling or shipping queues. We draft a custom 15-second story integration within 24 hours." },
        { num: "02", title: "Studio-Grade 4K Visuals", body: "Documentary pacing, crisp motion graphics, and authoritative voiceover engineered for high watch-time." },
        { num: "03", title: "Native 3-Language Localization", body: "Cultural hooks adapted separately for German, English, and Spanish audiences - never robotic translation." },
        { num: "04", title: "Paid Ads Ready (Whitelisting)", body: "Clean 9:16 assets ready for Meta Partnership Ads and TikTok Spark Ads authorization from day one." }
      ],
      verticals: ["Digital Products", "Mobile Apps", "SaaS & AI Tools", "eSIM & Travel Tech", "Education & Languages", "Pet & Nature Brands"],
      packages: [
        {
          id: "pilot",
          name: "Single-Market Pilot",
          standardPrice: "Standard €250",
          anchorLabel: "First-Partner Pilot",
          price: "€120 ($129)",
          microNote: "Single-format micro-test option available from €95",
          recommended: false,
          desc: "Ideal low-risk pilot in one high-intent market (DE, EN, or ES).",
          items: [
            "1 custom 4K editorial Reel (DE, EN, or ES)",
            "1 dedicated Link Story (24h)",
            "30-day Paid Usage / Spark Ads Code",
            "Tracked UTM link & performance recap"
          ]
        },
        {
          id: "tricontinental",
          name: "Tri-Continental 3-in-1",
          standardPrice: "Standard €550",
          anchorLabel: "First-3 Case-Study Offer",
          price: "€195 ($210)",
          microNote: null,
          recommended: true,
          desc: "Simultaneous native launch across DE + EN + ES (IG + TikTok) with full ad rights.",
          items: [
            "3 natively localized 4K Reels (DE + EN + ES)",
            "Spanish TikTok dual-platform syndication",
            "30-day Paid Usage Rights / Spark Ads Code",
            "Unified cross-market analytics summary"
          ]
        },
        {
          id: "hybrid",
          name: "Hybrid Performance",
          standardPrice: null,
          anchorLabel: "Performance Alignment",
          price: "€120 base + 15-20% commission",
          microNote: null,
          recommended: false,
          desc: "Guaranteed production base + tracked audience discount/referral code.",
          items: [
            "Guaranteed production base (€120)",
            "15-20% tracked audience discount/referral commission",
            "Custom promo code & Story link placement",
            "Multi-language scaling option on winning hook"
          ]
        }
      ],
      channelsMeta: {
        weltgeistdogukan: { langLabel: "DE - DACH Tier-1", role: "Germany, Austria & Switzerland High-Purchasing-Power Hub" },
        destellodogukan: { langLabel: "ES - IG + TikTok Dual Engine", role: "Spain & Latin America Viral Science & Discovery Network" },
        iamdogukanhakan: { langLabel: "EN - US / Anglo Core", role: "United States, UK, Canada & Australia Discovery Hub" }
      }
    },
    de: {
      brandSubtitle: "Mehrsprachiges Mediennetzwerk",
      navChannels: "Kanale",
      navDemographics: "Zielgruppe",
      navExamples: "Referenzen",
      navPackages: "Pakete",
      navContact: "Kontakt",
      navCta: "Konzept anfragen",
      livePrefix: "Live-Datenstand",
      organicBadge: "100% Organisches Wachstum - Keine Bots",
      pipelineBadge: "DE + EN + ES + TikTok",
      heroTitle: "Mehrsprachiges Wissenschafts- & Natur-Storytelling - 3 Kontinente, 1 Pipeline",
      heroLead: "Starke Retention durch redaktionelle Reels, Karussells und TikTok-Erklarvideos fur denkende Erwachsene (96%+ ab 25 Jahren). Ein Briefing startet nativ im DACH-Raum, in den USA/Anglosphare und in Spanien/LATAM.",
      heroCtaPrimary: "15-Sekunden-Konzept anfordern",
      heroCtaSecondary: "Starter-Pakete ansehen",
      kpiIgFollowersLabel: "Aktive IG-Follower",
      kpiIgFollowersSub: "3 aktive IG-Kanale (100% organisch)",
      kpiCombinedLabel: "Inklusive TikTok",
      kpiCombinedSub: "Mit @destellodogukan TikTok",
      kpiViews30dLabel: "30-Tage IG-Aufrufe",
      kpiViews30dSub: "+ 7,4 Mio. TikTok-Welle (ES)",
      kpiEng30dLabel: "30-Tage IG-Interaktionen",
      kpiEng30dSub: "Likes, Shares, Saves & Kommentare",
      channelsEyebrow: "LIVE-KANALUBERSICHT",
      channelsTitle: "Drei muttersprachliche Markte. Ohne Agentur-Reibung.",
      channelsLead: "Alle Zahlen werden automatisch aus unserem taglichen Instagram-Snapshot geladen. Aufgefuhrt sind ausschliesslich aktive Verkaufskanale.",
      demoEyebrow: "ZIELGRUPPEN-ANALYSE",
      demoTitle: "Kaufkraftstarke erwachsene Zielgruppe",
      demoLead: "Uber 96% unserer Follower sind Erwachsene ab 25 Jahren, gefiltert durch fundiertes Wissenschafts- und Natur-Storytelling.",
      examplesEyebrow: "BEWIESENE PERFORMANCE",
      examplesTitle: "Ausgewahlte Top-Beitrage",
      examplesLead: "Direkte Links zu unseren erfolgreichsten organischen Reels und Karussells auf Deutsch, Spanisch und Englisch.",
      filterAll: "Alle Markte",
      whyEyebrow: "DER FACELESS-VORTEIL",
      whyTitle: "Entwickelt fur Marken mit Anspruch an Tempo & Skalierung",
      whyLead: "Redaktionelle Doku-Produktion vermeidet Termin- und Versandengpasse und liefert direkt einsetzbare Ad-Assets.",
      verticalsLabel: "Passende Branchen:",
      packagesEyebrow: "CASE-STUDY-ANKERPREISE",
      packagesTitle: "Risikoarme Pakete fur den ersten Test",
      packagesLead: "Starten Sie mit einem einzelnen Markt-Piloten oder gleichzeitig auf drei Kontinenten. Alle Pakete enthalten klare Nutzungsrechte.",
      bufferBadge: "Make-Good-Garantie",
      bufferTitle: "Risikofreier Performance-Buffer:",
      bufferBody: "Falls eine Integration innerhalb von 30 Tagen unter unserem 10-Reel-Median liegt, liefern wir eine kostenlose Folge-Integration oder +30 Tage kostenlose Paid-Ad-Code-Verlangerung.",
      physicalNoteTitle: "Hinweis zu physischen Produkten:",
      physicalNoteBody: "Digital-first Workflow; physische Hardware oder Produkte werden nur bei DDP-Versand (Zoll vorab bezahlt) oder lokaler Distribution in der Turkei akzeptiert.",
      turnaroundTitle: "3-Schritte-Ablauf",
      step1: "Konzept in 24h",
      step2: "Entwurfsfreigabe",
      step3: "Multi-Sprach-Launch",
      payoutTitle: "Flexible globale Zahlung",
      payoutBody: "Flexible globale Zahlungen: SEPA / Uberweisung (IBAN), Wise, Payoneer oder Krypto (USDC/USDT). Vertrag & Rechnung inklusive.",
      contactEyebrow: "1-KLICK-BRIEFING",
      contactTitle: "Individuelles 15-Sekunden-Videokonzept in 24 Stunden",
      contactLead: "Wahlen Sie unten Ihr Wunschpaket und Ihren Zielmarkt. Der Button offnet eine vorausgefullte E-Mail direkt an Dogukan Hakan.",
      labelPackage: "Gewahltes Paket",
      labelMarket: "Primarer Zielmarkt",
      labelBrand: "Marke / Produktname (optional)",
      brandPlaceholder: "z.B. NordVPN, EcoFlow, PetLab",
      btnSendEmail: "Vorausgefullte E-Mail offnen",
      btnCopyEmail: "E-Mail kopieren:",
      copiedMsg: "dogukanhakann@gmail.com in die Zwischenablage kopiert.",
      footerTag: "100% Organisches mehrsprachiges Wissenschafts- & Naturnetzwerk",
      themeLight: "Hell",
      themeDark: "Dunkel",
      statFollowers: "Follower",
      statViews30d: "30T Aufrufe",
      statViewers30d: "30T Zuschauer",
      statReach30d: "30T Reichweite",
      statLikes30d: "30T Likes",
      statShares30d: "30T Shares",
      statSaves30d: "30T Saves",
      visitIg: "Instagram-Profil",
      visitTikTok: "TikTok-Profil",
      watchExample: "Beitrag ansehen ->",
      selectPackageBtn: "Paket auswahlen",
      recommendedBadge: "Empfohlen / Beliebteste Wahl",
      sourceLiveNote: "Live aus public_metrics.json synchronisiert",
      sourceFallbackNote: "Aus integriertem Snapshot geladen",
      pkgSelectOptions: {
        pilot: "First-Partner Pilot: €120 / $129 (Mikro-Test ab €95)",
        tricontinental: "Tri-Continental 3-in-1: €195 / $210 (Case-Study-Angebot)",
        hybrid: "Hybrid Performance (€120 Basis + 15-20% Provision)"
      },
      benefits: [
        { num: "01", title: "Kein Produktions-Engpass", body: "Keine Drehplane oder Lieferketten-Verzogerung. Sie erhalten in 24 Stunden ein passendes 15-Sekunden-Story-Konzept." },
        { num: "02", title: "4K-Qualitat auf Studio-Niveau", body: "Dokumentarisches Pacing, klare Motion Graphics und prazises Voiceover fur maximale Wiedergabezeit." },
        { num: "03", title: "Native 3-Sprachen-Lokalisierung", body: "Eigene Hooks fur Deutsch, Englisch und Spanisch - niemals mechanische Ubersetzung." },
        { num: "04", title: "Bereit fur Paid Ads (Whitelisting)", body: "Saubere 9:16-Assets, sofort nutzbar fur Meta Partnership Ads und TikTok Spark Ads." }
      ],
      verticals: ["Digitale Produkte", "Mobile Apps", "SaaS & KI-Tools", "eSIM & Travel Tech", "Bildung & Sprachen", "Pet & Natur-Marken"],
      packages: [
        {
          id: "pilot",
          name: "Single-Market Pilot",
          standardPrice: "Standard €250",
          anchorLabel: "First-Partner Pilot",
          price: "€120 ($129)",
          microNote: "Single-Format-Mikrotest-Option ab €95 verfugbar",
          recommended: false,
          desc: "Ideal fur einen fokussierten Ersttest in einem kaufkraftstarken Markt (DE, EN oder ES).",
          items: [
            "1 massgeschneidertes 4K-Reel (DE, EN oder ES)",
            "1 Link-Story (24 Stunden)",
            "30 Tage Paid Usage / Spark Ads Code",
            "Tracking-Link (UTM) & Performance-Auswertung"
          ]
        },
        {
          id: "tricontinental",
          name: "Tri-Continental 3-in-1",
          standardPrice: "Standard €550",
          anchorLabel: "First-3 Case-Study-Angebot",
          price: "€195 ($210)",
          microNote: null,
          recommended: true,
          desc: "Gleichzeitiger nativer Launch in DE + EN + ES (IG + TikTok) inklusive Paid Usage Rights.",
          items: [
            "3 nativ lokalisierte 4K-Reels (DE + EN + ES)",
            "Zusatzliche Verbreitung auf Spanisch-TikTok",
            "30 Tage Paid Usage Rights / Spark Ads Code",
            "Kompakter Cross-Market-Report"
          ]
        },
        {
          id: "hybrid",
          name: "Hybrid Performance",
          standardPrice: null,
          anchorLabel: "Performance-Partnerschaft",
          price: "€120 Basis + 15-20% Provision",
          microNote: null,
          recommended: false,
          desc: "Garantierte Produktionsbasis + messbarer Rabatt-/Empfehlungscode fur Ihre Zielgruppe.",
          items: [
            "Garantierte Produktionsbasis (€120)",
            "15-20% Provision uber Rabatt- oder Empfehlungscode",
            "Eigener Promo-Code & Story-Link-Platzierung",
            "Skalierungsoption auf weitere Sprachen"
          ]
        }
      ],
      channelsMeta: {
        weltgeistdogukan: { langLabel: "DE - DACH Tier-1", role: "Deutschland, Osterreich & Schweiz - kaufkraftstarkes Kernpublikum" },
        destellodogukan: { langLabel: "ES - IG + TikTok Dual Engine", role: "Spanien & Lateinamerika - virales Wissenschafts- & Entdeckernetzwerk" },
        iamdogukanhakan: { langLabel: "EN - US / Anglo Core", role: "USA, Grossbritannien, Kanada & Australien" }
      }
    },
    es: {
      brandSubtitle: "Red de Medios Multilingue",
      navChannels: "Canales",
      navDemographics: "Audiencia",
      navExamples: "Ejemplos",
      navPackages: "Paquetes",
      navContact: "Contacto",
      navCta: "Pedir Concepto",
      livePrefix: "Datos en vivo",
      organicBadge: "100% Crecimiento Organico - Cero Bots",
      pipelineBadge: "DE + EN + ES + TikTok",
      heroTitle: "Narrativa Cientifica y de Naturaleza Multilingue - 3 Continentes, 1 Flujo",
      heroLead: "Reels editoriales, carruseles y videos de TikTok de alta retencion disenados para adultos que piensan (96%+ mayores de 25 anos). Un solo brief lanza de forma nativa en DACH, EE.UU. y Espana/LATAM.",
      heroCtaPrimary: "Solicitar Concepto de 15 Segundos",
      heroCtaSecondary: "Ver Paquetes Iniciales",
      kpiIgFollowersLabel: "Seguidores Activos IG",
      kpiIgFollowersSub: "3 canales activos en IG (100% organico)",
      kpiCombinedLabel: "Combinado con TikTok",
      kpiCombinedSub: "Incluye @destellodogukan TikTok",
      kpiViews30dLabel: "Vistas IG (30 dias)",
      kpiViews30dSub: "+ 7.4M ola viral en TikTok (ES)",
      kpiEng30dLabel: "Interacciones IG (30 dias)",
      kpiEng30dSub: "Me gusta, compartidos, guardados y comentarios",
      channelsEyebrow: "CANALES EN VIVO",
      channelsTitle: "Tres Mercados Nativos. Cero Friccion.",
      channelsLead: "Las metricas se actualizan automaticamente desde nuestro repositorio diario de Instagram. Solo se muestran canales activos.",
      demoEyebrow: "INTELIGENCIA DE AUDIENCIA",
      demoTitle: "Publico Adulto con Capacidad de Compra",
      demoLead: "Mas del 96% de nuestra audiencia tiene 25 anos o mas, atraida por divulgacion cientifica y documental de alta calidad.",
      examplesEyebrow: "RENDIMIENTO COMPROBADO",
      examplesTitle: "Contenido Destacado",
      examplesLead: "Enlaces directos a nuestros Reels y carruseles organicos con mayor rendimiento en aleman, espanol e ingles.",
      filterAll: "Todos",
      whyEyebrow: "VENTAJA EDITORIAL FACELESS",
      whyTitle: "Disenado para Marcas que Buscan Velocidad y Escala",
      whyLead: "La produccion documental elimina cuellos de botella de grabacion y entrega piezas limpias listas para anuncios.",
      verticalsLabel: "Sectores Ideales:",
      packagesEyebrow: "PRECIOS ANCLA CASE-STUDY",
      packagesTitle: "Paquetes Iniciales de Baja Friccion",
      packagesLead: "Empieza con un piloto en un mercado o lanza simultaneamente en tres continentes. Todos los paquetes incluyen derechos de uso.",
      bufferBadge: "Garantia Make-Good",
      bufferTitle: "Garantia de Rendimiento Sin Riesgo:",
      bufferBody: "Si una integracion rinde por debajo de nuestra mediana de 10 Reels en 30 dias, entregamos una integracion de seguimiento gratuita o +30 dias de extension gratuita del codigo Paid Ad.",
      physicalNoteTitle: "Nota sobre productos fisicos:",
      physicalNoteBody: "Flujo digital prioritario; hardware o productos fisicos solo se aceptan con envio DDP (impuestos pagados) o distribucion local en Turquia.",
      turnaroundTitle: "Entrega en 3 Pasos",
      step1: "Concepto en 24h",
      step2: "Aprobacion de Borrador",
      step3: "Lanzamiento Multilingue",
      payoutTitle: "Pagos Globales Flexibles",
      payoutBody: "Pagos globales flexibles: SEPA / Transferencia (IBAN), Wise, Payoneer o Cripto (USDC/USDT). Contrato y factura incluidos.",
      contactEyebrow: "BRIEF EN UN CLIC",
      contactTitle: "Recibe un Concepto Visual de 15 Segundos en 24 Horas",
      contactLead: "Elige tu paquete y mercado objetivo. El boton abrira un correo prellenado directamente para Dogukan Hakan.",
      labelPackage: "Paquete Seleccionado",
      labelMarket: "Mercado Principal",
      labelBrand: "Marca / Producto (opcional)",
      brandPlaceholder: "ej. NordVPN, EcoFlow, PetLab",
      btnSendEmail: "Abrir Correo Prellenado",
      btnCopyEmail: "Copiar correo:",
      copiedMsg: "dogukanhakann@gmail.com copiado al portapapeles.",
      footerTag: "Red Multilingue 100% Organica de Ciencia y Naturaleza",
      themeLight: "Claro",
      themeDark: "Oscuro",
      statFollowers: "Seguidores",
      statViews30d: "Vistas 30d",
      statViewers30d: "Espectadores 30d",
      statReach30d: "Alcance 30d",
      statLikes30d: "Me gusta 30d",
      statShares30d: "Compartidos 30d",
      statSaves30d: "Guardados 30d",
      visitIg: "Perfil Instagram",
      visitTikTok: "Perfil TikTok",
      watchExample: "Ver publicacion ->",
      selectPackageBtn: "Elegir Paquete",
      recommendedBadge: "Recomendado / Mas Popular",
      sourceLiveNote: "Sincronizado en vivo desde public_metrics.json",
      sourceFallbackNote: "Cargado desde respaldo interno",
      pkgSelectOptions: {
        pilot: "First-Partner Pilot: €120 / $129 (micro-prueba desde €95)",
        tricontinental: "Tri-Continental 3-in-1: €195 / $210 (Oferta Case-Study)",
        hybrid: "Hybrid Performance (€120 base + 15-20% comision)"
      },
      benefits: [
        { num: "01", title: "Cero Cuellos de Botella", body: "Sin retrasos logisticos ni agendas complejas. Entregamos un guion visual de 15 segundos en 24 horas." },
        { num: "02", title: "Visuales 4K de Nivel Estudio", body: "Ritmo documental, graficos limpios y locucion nativa pensados para maximizar la retencion." },
        { num: "03", title: "Localizacion Nativa en 3 Idiomas", body: "Ganchos adaptados culturalmente para aleman, ingles y espanol - nunca traducciones literales." },
        { num: "04", title: "Listo para Paid Ads (Spark Ads)", body: "Piezas verticales 9:16 listas para Meta Partnership Ads y TikTok Spark Ads desde el primer dia." }
      ],
      verticals: ["Productos Digitales", "Apps Moviles", "SaaS e IA", "eSIM y Viajes", "Educacion e Idiomas", "Mascotas y Naturaleza"],
      packages: [
        {
          id: "pilot",
          name: "Single-Market Pilot",
          standardPrice: "Estandar €250",
          anchorLabel: "First-Partner Pilot",
          price: "€120 ($129)",
          microNote: "Opcion de micro-prueba de formato unico disponible desde €95",
          recommended: false,
          desc: "Prueba de bajo riesgo en un solo mercado clave (DE, EN o ES).",
          items: [
            "1 Reel editorial 4K a medida (DE, EN o ES)",
            "1 Story con enlace (24h)",
            "Codigo de Paid Usage / Spark Ads por 30 dias",
            "Enlace UTM rastreado y resumen de metricas"
          ]
        },
        {
          id: "tricontinental",
          name: "Tri-Continental 3-in-1",
          standardPrice: "Estandar €550",
          anchorLabel: "Oferta First-3 Case-Study",
          price: "€195 ($210)",
          microNote: null,
          recommended: true,
          desc: "Lanzamiento simultaneo y nativo en DE + EN + ES (IG + TikTok) con derechos de pauta.",
          items: [
            "3 Reels 4K localizados nativamente (DE + EN + ES)",
            "Publicacion dual en TikTok en espanol",
            "Derechos de Paid Usage / Spark Ads por 30 dias",
            "Resumen unificado de rendimiento multimercado"
          ]
        },
        {
          id: "hybrid",
          name: "Hybrid Performance",
          standardPrice: null,
          anchorLabel: "Alineacion por Resultados",
          price: "€120 base + 15-20% comision",
          microNote: null,
          recommended: false,
          desc: "Base de produccion garantizada + codigo de descuento/referido rastreado.",
          items: [
            "Base de produccion garantizada (€120)",
            "15-20% de comision rastreada por descuento o referido",
            "Codigo promocional y enlace en Story",
            "Opcion de escalar el gancho ganador a mas idiomas"
          ]
        }
      ],
      channelsMeta: {
        weltgeistdogukan: { langLabel: "DE - DACH Tier-1", role: "Alemania, Austria y Suiza - audiencia de alto poder adquisitivo" },
        destellodogukan: { langLabel: "ES - IG + TikTok Dual Engine", role: "Espana y Latinoamerica - motor viral de ciencia y descubrimiento" },
        iamdogukanhakan: { langLabel: "EN - US / Anglo Core", role: "Estados Unidos, Reino Unido, Canada y Australia" }
      }
    }
  };

  function track(eventName, props) {
    try {
      const key = window.MEDIA_KIT_POSTHOG_KEY;
      if (!key) return;
      const host = (window.MEDIA_KIT_POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/$/, "");
      const payload = {
        api_key: key,
        event: eventName,
        distinct_id: "media_kit_visitor",
        properties: Object.assign({
          lang: state.lang,
          theme: state.theme,
          page_url: window.location.href
        }, props || {})
      };
      fetch(host + "/capture/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (_) {}
  }

  function formatCompact(num) {
    if (num === null || num === undefined || Number.isNaN(Number(num))) return "-";
    const n = Number(num);
    if (n >= 1000000) return (n / 1000000).toFixed(2).replace(/\.?0+$/, "") + "M";
    if (n >= 10000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return n.toLocaleString("en-US");
  }

  function formatExact(num) {
    if (num === null || num === undefined || Number.isNaN(Number(num))) return "-";
    return Number(num).toLocaleString("en-US");
  }

  function getViews30d(acc) {
    if (!acc) return null;
    if (acc.icerik_goruntulenme_30g !== undefined && acc.icerik_goruntulenme_30g !== null) {
      return Number(acc.icerik_goruntulenme_30g);
    }
    if (acc.goruntulenme_30g !== undefined && acc.goruntulenme_30g !== null) {
      return Number(acc.goruntulenme_30g);
    }
    return null;
  }

  function readQueryLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase().trim();
    if (q === "de" || q === "en" || q === "es") return q;
    return null;
  }

  function applyTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    try {
      localStorage.setItem("mk_theme", state.theme);
    } catch (_) {}
    updateThemeButton();
  }

  function updateThemeButton() {
    const t = I18N[state.lang];
    const iconEl = document.getElementById("themeIcon");
    const labelEl = document.getElementById("themeLabel");
    if (!iconEl || !labelEl) return;
    if (state.theme === "dark") {
      iconEl.innerHTML = "&#9788;";
      labelEl.textContent = t.themeLight;
    } else {
      iconEl.innerHTML = "&#9790;";
      labelEl.textContent = t.themeDark;
    }
  }

  function applyLang(lang, updateUrl) {
    if (!I18N[lang]) lang = "en";
    state.lang = lang;
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("mk_lang", lang);
    } catch (_) {}

    if (updateUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState({}, "", url.toString());
      } catch (_) {}
    }

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    const t = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (t[key]) {
        el.textContent = t[key];
      }
    });

    const brandInput = document.getElementById("brandInput");
    if (brandInput) brandInput.placeholder = t.brandPlaceholder;

    const pkgSelect = document.getElementById("pkgSelect");
    if (pkgSelect && t.pkgSelectOptions) {
      Array.prototype.forEach.call(pkgSelect.options, function (opt) {
        if (t.pkgSelectOptions[opt.value]) {
          opt.textContent = t.pkgSelectOptions[opt.value];
        }
      });
    }

    updateThemeButton();
    renderAll();
    updateMailto();
  }

  async function tryFetchJson(urls) {
    for (let i = 0; i < urls.length; i++) {
      try {
        const res = await fetch(urls[i], { cache: "no-store" });
        if (res.ok) {
          return { data: await res.json(), url: urls[i] };
        }
      } catch (_) {}
    }
    return null;
  }

  async function loadLiveData() {
    const liveRes = await tryFetchJson([PUBLIC_METRICS_URL]);
    if (liveRes && liveRes.data) {
      const d = liveRes.data;
      state.son = {
        tarih: (d.summary && d.summary.tarih) || d.generated_at || "2026-11-27",
        instagram: d.instagram || {},
        threads: d.threads || {}
      };
      state.deep = d;
      state.dataOrigin = "live";
      renderAll();
      return;
    }

    const fallbackRes = await tryFetchJson(["./media_kit_fallback.json"]);
    const fallback = fallbackRes ? fallbackRes.data : {};
    state.son = fallback.son_fallback || {};
    state.deep = fallback;
    state.dataOrigin = "fallback";
    renderAll();
  }

  function getActiveAccounts() {
    const ig = (state.son && state.son.instagram) || {};
    const keys = ["weltgeistdogukan", "destellodogukan", "iamdogukanhakan"];
    return keys.map(function (handle) {
      return { handle: handle, data: ig[handle] || {} };
    });
  }

  function renderKpis() {
    const t = I18N[state.lang];
    const accounts = getActiveAccounts();
    const tiktok = state.deep && state.deep.tiktok && state.deep.tiktok.destellodogukan;

    let igFollowers = 0;
    let views30d = 0;
    let interactions30d = 0;

    accounts.forEach(function (item) {
      const a = item.data;
      igFollowers += Number(a.takipci || 0);
      views30d += Number(getViews30d(a) || 0);
      interactions30d += Number(a.begeni_30g || 0) + Number(a.yorum_30g || 0) + Number(a.paylasim_30g || 0) + Number(a.kaydetme_30g || 0);
    });

    const combined = igFollowers + Number((tiktok && tiktok.takipci) || 0);
    const dateStr = (state.son && state.son.tarih) || (state.deep && state.deep.generated_at) || "2026-11-27";

    document.getElementById("liveDateBadge").textContent = t.livePrefix + ": " + dateStr;
    document.getElementById("kpiIgFollowers").textContent = formatExact(igFollowers);
    document.getElementById("kpiCombinedFollowers").textContent = formatCompact(combined) + "+";
    document.getElementById("kpiViews30d").textContent = formatCompact(views30d) + "+";
    document.getElementById("kpiEng30d").textContent = formatCompact(interactions30d) + "+";

    const noteEl = document.getElementById("dataSourceNote");
    if (noteEl) {
      noteEl.textContent = (state.dataOrigin === "live" ? t.sourceLiveNote : t.sourceFallbackNote) + " (" + dateStr + ").";
    }
  }

  function renderChannels() {
    const t = I18N[state.lang];
    const grid = document.getElementById("channelGrid");
    if (!grid) return;
    const accounts = getActiveAccounts();
    const tiktok = state.deep && state.deep.tiktok && state.deep.tiktok.destellodogukan;

    grid.innerHTML = accounts.map(function (item) {
      const h = item.handle;
      const a = item.data;
      const meta = t.channelsMeta[h] || { langLabel: h, role: "" };
      const views = getViews30d(a);

      let extraStats = "";
      if (a.izleyici_30g !== undefined && a.izleyici_30g !== null) {
        extraStats += '<div class="stat-box"><span>' + t.statViewers30d + "</span><strong>" + formatCompact(a.izleyici_30g) + "</strong></div>";
      }
      if (a.erisim_30g !== undefined && a.erisim_30g !== null) {
        extraStats += '<div class="stat-box"><span>' + t.statReach30d + "</span><strong>" + formatCompact(a.erisim_30g) + "</strong></div>";
      }

      let tiktokBlock = "";
      let tiktokLink = "";
      if (h === "destellodogukan" && tiktok) {
        tiktokBlock =
          '<div class="tiktok-addon">' +
          "<strong>TikTok Dual Engine (" + formatCompact(tiktok.takipci) + " Followers)</strong>" +
          formatCompact(tiktok.goruntulenme_dalga) + "+ Views | " +
          formatCompact(tiktok.begeni) + " Likes | " +
          formatCompact(tiktok.paylasim) + " Shares | " +
          tiktok.fyp_oran + "% FYP Organic" +
          "</div>";
        tiktokLink = '<a class="channel-link" href="' + tiktok.url + '" target="_blank" rel="noopener noreferrer">' + t.visitTikTok + " -></a>";
      }

      return (
        '<article class="channel-card">' +
        '  <div class="channel-top">' +
        '    <div>' +
        '      <h3 class="channel-handle">@' + h + "</h3>" +
        '      <p class="channel-role">' + meta.role + "</p>" +
        "    </div>" +
        '    <span class="channel-lang-pill">' + meta.langLabel + "</span>" +
        "  </div>" +
        '  <div class="channel-stats">' +
        '    <div class="stat-box"><span>' + t.statFollowers + "</span><strong>" + formatExact(a.takipci) + "</strong></div>" +
        '    <div class="stat-box"><span>' + t.statViews30d + "</span><strong>" + formatCompact(views) + "</strong></div>" +
        '    <div class="stat-box"><span>' + t.statLikes30d + "</span><strong>" + formatCompact(a.begeni_30g) + "</strong></div>" +
        '    <div class="stat-box"><span>' + t.statShares30d + " / " + t.statSaves30d + "</span><strong>" + formatCompact(Number(a.paylasim_30g || 0) + Number(a.kaydetme_30g || 0)) + "</strong></div>" +
             extraStats +
        "  </div>" +
           tiktokBlock +
        '  <div class="channel-links">' +
        '    <a class="channel-link" href="https://www.instagram.com/' + h + '/" target="_blank" rel="noopener noreferrer">' + t.visitIg + " -></a>" +
             tiktokLink +
        "  </div>" +
        "</article>"
      );
    }).join("");
  }

  function renderBarRow(label, pct, emerald) {
    const safePct = Math.max(0, Math.min(100, Number(pct || 0)));
    return (
      '<div class="bar-item">' +
      '  <div class="bar-item-head"><span>' + label + "</span><strong>" + safePct.toFixed(1).replace(/\.0$/, "") + "%</strong></div>" +
      '  <div class="bar-track"><div class="bar-fill' + (emerald ? " bar-fill-emerald" : "") + '" style="width:' + safePct + '%"></div></div>' +
      "</div>"
    );
  }

  function renderDemographics() {
    const grid = document.getElementById("demoGrid");
    if (!grid || !state.deep || !state.deep.demographics) return;
    const d = state.deep.demographics;
    const lang = state.lang;

    const deTitle = { en: "DE @weltgeistdogukan - Geography", de: "DE @weltgeistdogukan - Geografie", es: "DE @weltgeistdogukan - Geografia" }[lang];
    const enTitle = { en: "EN @iamdogukanhakan - Geography", de: "EN @iamdogukanhakan - Geografie", es: "EN @iamdogukanhakan - Geografia" }[lang];
    const esTitle = { en: "ES @destellodogukan - Dual Discovery", de: "ES @destellodogukan - Dual-Reichweite", es: "ES @destellodogukan - Alcance Dual" }[lang];
    const ageTitle = { en: "Age & Gender Maturity (All Hubs)", de: "Alters- & Geschlechterstruktur", es: "Madurez Demografica y Genero" }[lang];

    const deBars = (d.de.countries || []).map(function (c) {
      return renderBarRow((c.name && c.name[lang]) || c.code, c.pct, false);
    }).join("");

    const enBars = (d.en.countries || []).map(function (c) {
      return renderBarRow((c.name && c.name[lang]) || c.code, c.pct, false);
    }).join("");

    const esBars = (d.es.regions || []).map(function (r) {
      return renderBarRow((r.name && r.name[lang]) || r.code, r.pct, false);
    }).join("") + renderBarRow("TikTok For You Page (Organic)", d.es.fyp_organic, true);

    const ageBars = [
      renderBarRow("DE Aged 25+ (" + d.de.age_25_54 + "% core 25-54)", d.de.age_25_plus, true),
      renderBarRow("EN Aged 25+ (Adult US/Anglo)", d.en.age_25_plus, true),
      renderBarRow("ES Core Working Adults (25-54)", d.es.age_25_54, false),
      renderBarRow("DE Gender Split (" + d.de.gender_female + "% W / " + d.de.gender_male + "% M)", d.de.gender_female, false),
      renderBarRow("EN Gender Split (" + d.en.gender_female + "% W / " + d.en.gender_male + "% M)", d.en.gender_female, false)
    ].join("");

    grid.innerHTML =
      '<article class="demo-card">' +
      '  <div class="demo-card-head"><h3>' + deTitle + '</h3><span class="demo-highlight">' + d.de.dach_total + "% DACH</span></div>" +
      '  <div class="bar-list">' + deBars + "</div>" +
      '  <p class="demo-subnote">Tier-1 European purchasing power across Germany, Austria, and Switzerland.</p>' +
      "</article>" +
      '<article class="demo-card">' +
      '  <div class="demo-card-head"><h3>' + enTitle + '</h3><span class="demo-highlight">' + d.en.anglo_total + "% Anglo Tier-1</span></div>" +
      '  <div class="bar-list">' + enBars + "</div>" +
      '  <p class="demo-subnote">Direct US-majority entry (51.4%) complemented by UK, Canada, and Australia.</p>' +
      "</article>" +
      '<article class="demo-card">' +
      '  <div class="demo-card-head"><h3>' + esTitle + '</h3><span class="demo-highlight">' + d.es.fyp_organic + "% FYP Organic</span></div>" +
      '  <div class="bar-list">' + esBars + "</div>" +
      '  <p class="demo-subnote">' + ((d.es.gender_note && d.es.gender_note[lang]) || "") + "</p>" +
      "</article>" +
      '<article class="demo-card">' +
      '  <div class="demo-card-head"><h3>' + ageTitle + '</h3><span class="demo-highlight">96%+ Aged 25+</span></div>' +
      '  <div class="bar-list">' + ageBars + "</div>" +
      '  <p class="demo-subnote">Adult decision-makers and credit-card holders, not teen dance traffic.</p>' +
      "</article>";
  }

  function renderExamples() {
    const grid = document.getElementById("examplesGrid");
    if (!grid || !state.deep || !state.deep.examples) return;
    const t = I18N[state.lang];
    const ex = state.deep.examples;
    const filter = state.showcaseFilter;

    let items = [];
    ["de", "es", "en"].forEach(function (langKey) {
      if (filter === "all" || filter === langKey) {
        (ex[langKey] || []).forEach(function (entry) {
          items.push(Object.assign({ langKey: langKey }, entry));
        });
      }
    });

    grid.innerHTML = items.map(function (item) {
      const title = (item.title && item.title[state.lang]) || (item.title && item.title.en) || "";
      const summary = (item.summary && item.summary[state.lang]) || (item.summary && item.summary.en) || "";
      return (
        '<a class="example-card" href="' + item.url + '" target="_blank" rel="noopener noreferrer" data-example-id="' + item.id + '">' +
        '  <div class="example-meta">' +
        '    <span class="example-lang">' + item.langKey.toUpperCase() + " · " + item.format + "</span>" +
        '    <span class="example-metric">' + item.metric_badge + "</span>" +
        "  </div>" +
        "  <h3>" + title + "</h3>" +
        "  <p>" + summary + "</p>" +
        '  <div class="example-footer">' +
        "    <span>" + item.secondary_metric + "</span>" +
        '    <span class="example-cta">' + t.watchExample + "</span>" +
        "  </div>" +
        "</a>"
      );
    }).join("");

    grid.querySelectorAll(".example-card").forEach(function (card) {
      card.addEventListener("click", function () {
        track("example_click", { example_id: card.getAttribute("data-example-id") });
      });
    });
  }

  function renderBenefits() {
    const t = I18N[state.lang];
    const bGrid = document.getElementById("benefitsGrid");
    const vPills = document.getElementById("verticalsPills");
    if (bGrid) {
      bGrid.innerHTML = t.benefits.map(function (b) {
        return (
          '<article class="benefit-card">' +
          '  <div class="benefit-num">' + b.num + "</div>" +
          "  <h3>" + b.title + "</h3>" +
          "  <p>" + b.body + "</p>" +
          "</article>"
        );
      }).join("");
    }
    if (vPills) {
      vPills.innerHTML = t.verticals.map(function (v) {
        return '<span class="vertical-pill">' + v + "</span>";
      }).join("");
    }
  }

  function renderPackages() {
    const t = I18N[state.lang];
    const grid = document.getElementById("packagesGrid");
    if (!grid) return;

    grid.innerHTML = t.packages.map(function (pkg) {
      const badgeHtml = pkg.recommended ? '<span class="package-badge">' + t.recommendedBadge + "</span>" : "";
      const anchorHtml = (pkg.standardPrice || pkg.anchorLabel)
        ? '<div class="package-anchor-row">' +
          (pkg.standardPrice ? '<span class="package-standard-price">' + pkg.standardPrice + "</span>" : "") +
          (pkg.anchorLabel ? '<span class="package-anchor-tag">' + pkg.anchorLabel + "</span>" : "") +
          "</div>"
        : "";
      const microHtml = pkg.microNote ? '<p class="package-micro-note">' + pkg.microNote + "</p>" : "";
      const listHtml = pkg.items.map(function (li) { return "<li>" + li + "</li>"; }).join("");
      return (
        '<article class="package-card' + (pkg.recommended ? " recommended" : "") + '">' +
          badgeHtml +
        "  <h3>" + pkg.name + "</h3>" +
        '  <div class="package-price-wrap">' +
             anchorHtml +
        '    <div class="package-price">' + pkg.price + "</div>" +
             microHtml +
        "  </div>" +
        '  <p class="package-desc">' + pkg.desc + "</p>" +
        '  <ul class="package-list">' + listHtml + "</ul>" +
        '  <button type="button" class="btn ' + (pkg.recommended ? "btn-primary" : "btn-ghost") + ' package-btn" data-select-pkg="' + pkg.id + '">' + t.selectPackageBtn + "</button>" +
        "</article>"
      );
    }).join("");

    grid.querySelectorAll("[data-select-pkg]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const pkgId = btn.getAttribute("data-select-pkg");
        state.selectedPackage = pkgId;
        const select = document.getElementById("pkgSelect");
        if (select) select.value = pkgId;
        updateMailto();
        track("package_select", { package_id: pkgId });
        const contact = document.getElementById("contact");
        if (contact) contact.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function updateMailto() {
    const btn = document.getElementById("mailtoBtn");
    const pkgSelect = document.getElementById("pkgSelect");
    const marketSelect = document.getElementById("marketSelect");
    const brandInput = document.getElementById("brandInput");
    if (!btn || !pkgSelect || !marketSelect) return;

    const pkgText = pkgSelect.options[pkgSelect.selectedIndex].text;
    const marketText = marketSelect.value;
    const brandName = (brandInput && brandInput.value.trim()) || "[Brand Name]";

    const subject = "15-Second Concept Request: " + brandName + " (" + pkgText + ")";
    const body = [
      "Hi Dogukan,",
      "",
      "We saw your multilingual Media Kit and would like to request a 15-second visual integration concept.",
      "",
      "- Brand / Product: " + brandName,
      "- Package Interest: " + pkgText,
      "- Target Market(s): " + marketText,
      "- Preferred Language: " + state.lang.toUpperCase(),
      "",
      "Best regards,"
    ].join("\n");

    btn.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function renderAll() {
    renderKpis();
    renderChannels();
    renderDemographics();
    renderExamples();
    renderBenefits();
    renderPackages();
  }

  function init() {
    const qLang = readQueryLang();
    let savedLang = null;
    let savedTheme = null;
    try {
      savedLang = localStorage.getItem("mk_lang");
      savedTheme = localStorage.getItem("mk_theme");
    } catch (_) {}

    applyTheme(savedTheme || "dark");
    applyLang(qLang || savedLang || "en", Boolean(qLang));

    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextLang = btn.getAttribute("data-lang");
        applyLang(nextLang, true);
        track("language_switch", { next_lang: nextLang });
      });
    });

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const nextTheme = state.theme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        track("theme_toggle", { next_theme: nextTheme });
      });
    }

    document.querySelectorAll("[data-showcase-filter]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        const filter = tab.getAttribute("data-showcase-filter");
        state.showcaseFilter = filter;
        document.querySelectorAll("[data-showcase-filter]").forEach(function (other) {
          other.classList.toggle("active", other === tab);
        });
        renderExamples();
      });
    });

    ["pkgSelect", "marketSelect", "brandInput"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateMailto);
        el.addEventListener("change", updateMailto);
      }
    });

    const mailtoBtn = document.getElementById("mailtoBtn");
    if (mailtoBtn) {
      mailtoBtn.addEventListener("click", function () {
        track("concept_request_click", {
          package: document.getElementById("pkgSelect").value,
          market: document.getElementById("marketSelect").value
        });
      });
    }

    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const feedback = document.getElementById("copyFeedback");
        const msg = I18N[state.lang].copiedMsg;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(CONTACT_EMAIL).then(function () {
            if (feedback) feedback.textContent = msg;
          }).catch(function () {
            if (feedback) feedback.textContent = CONTACT_EMAIL;
          });
        } else if (feedback) {
          feedback.textContent = CONTACT_EMAIL;
        }
        track("email_copy");
      });
    }

    loadLiveData();
    track("pageview");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
