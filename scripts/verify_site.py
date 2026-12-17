"""Validate public routes, previews, assets, translations and the Worker contract."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
LANGUAGES = ("en", "de", "es", "tr")
MAIN_PAGES = ("index.html", "community/index.html", "media-kit/index.html", "curious-earth/index.html", "about/index.html", "contact/index.html")
PAGES = (*MAIN_PAGES, "404.html", "project-x/index.html")
MODULES = ("shared", "home", "community", "media-kit", "curious-earth", "contact", "assistant", "seasonal", "pricing", "about", "kaizen-motion", "project-x")
ICONS = ("favicon.svg", "favicon-32.png", "favicon-192.png", "apple-touch-icon.png", "og-card.png", "og-mediakit.png", "og-curious.png", "og-about.png")
OG_IMAGES = {
    "media-kit/index.html": "og-mediakit.png",
    "curious-earth/index.html": "og-curious.png",
    "about/index.html": "og-about.png",
}
PREVIEW_TEXT = ("og:title", "og:description", "og:image:alt", "twitter:title", "twitter:description")
STUDIO_COUNTS = (
    "short_form_videos", "instagram_posts", "curious_earth_documentaries", "curious_earth_dubbing_languages",
    "automation_scripts_min", "active_ai_workflows",
)
METRIC_FORMATTERS = (
    "flagship.subscribers", "flagship.views", "ecosystem.shorts", "ecosystem.posts",
    "ecosystem.documentaries", "ecosystem.dubbing",
)
WORKER = ROOT / "src/worker.js"
LOGOS = {
    "instagram", "youtube", "facebook", "tiktok", "tiktok-white",
    "x", "x-white", "threads", "threads-white", "github", "github-white", "telegram",
}
CRYPTO_ICONS = ("btc", "eth", "bnb", "base", "arb", "pol", "avax", "op", "sol", "sui", "apt", "usd", "eur", "try")
TOPIC_ICONS = (
    "finance_money", "business_economy", "survival_stories", "natural_disasters",
    "psychology", "human_body", "medicine_longevity", "micro_world",
    "history_moments", "ancient_mysteries", "space", "animals_nature",
    "ai_systems", "mega_engineering",
)
GARGANTUA_MODULES = ("kerr", "colour", "shader")
PAYMENT_ADDRESSES = (
    "0x8E8BD970c518e283b59D8915a5Ce6dA7401D0a73",
    "bc1qkdjccmzj8zkw292s8x4tsj5ccyda9csh7qvnrc",
    "7jFuoa8e8C6bwNnN8LEdeLp3KmveL3iXxcdfAhjqEWjv",
    "0x74ea16e9bfea6c5bde01a66ffe5cff476fd335680cbd12da45e73f43fc52b5f5",
    "0x16c8a9925c2e8ac47e447189a9941a5e5e65e1a83474c7816b32cecdcceb163a",
)
FORBIDDEN = {
    "automation wording": re.compile(
        r"\b(?:autonomous ai|ai systems lab|channel factory|synthetic voice|ai production collaborations)\b", re.I
    ),
    "personal address": re.compile("dogukanhakann" + r"@gmail\.com", re.I),
    "verification claim": re.compile(r"\bveri" + r"fied\b|\bmavi\s+t[ıi]k\b", re.I),
    "private project name": re.compile(r"\b(?:KPS" + r"S|EXI" + r"T)\b", re.I),
    "em dash": re.compile("\u2014"),
    "OpenRouter token": re.compile(r"sk-or-", re.I),
}
PATH_ATTRIBUTES = {"href", "src", "poster", "action"}
I18N_ATTRIBUTES = {"data-i18n", "data-i18n-label", "data-i18n-placeholder", "data-i18n-content", "data-title-key", "data-option-key"}
EXPECTED_WRANGLER = {
    "name": "dogukan-media-kit",
    "main": "src/worker.js",
    "compatibility_date": "2026-11-28",
    "assets": {
        "directory": "./site",
        "binding": "ASSETS",
        "run_worker_first": ["/api/*"],
        "html_handling": "drop-trailing-slash",
        "not_found_handling": "404-page",
    },
    "d1_databases": [
        {
            "binding": "COMMUNITY_DB",
            "database_name": "dogukan-community",
            "database_id": "364079f6-903a-4f28-bfda-f31b865a1c96",
        }
    ],
}


class Markup(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.paths = []
        self.tags = []
        self.keys = set()
        self.ids = set()
        self.duplicate_ids = set()
        self.scripts = []
        self.copy = []
        self.i18n_issues = []
        self.translated_span = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        self.tags.append((tag, values))
        if self.translated_span:
            self.i18n_issues.append((self.getpos()[0], "translated span contains markup"))
        if "data-i18n" in values:
            if tag != "span":
                self.i18n_issues.append((self.getpos()[0], "data-i18n must be on a text-only span"))
            self.translated_span = tag == "span"
        for attribute, value in attrs:
            if value is None:
                continue
            if attribute in PATH_ATTRIBUTES:
                self.paths.append((self.getpos()[0], value))
            if attribute == "srcset":
                self.paths.extend((self.getpos()[0], source.strip().split()[0])
                                  for source in value.split(",") if source.strip())
            if attribute in I18N_ATTRIBUTES:
                self.keys.add(value)
            if attribute in {"alt", "title", "aria-label", "content", "placeholder"}:
                self.copy.append(value)
            if attribute == "src" and tag == "script":
                self.scripts.append(value)
            if attribute == "id":
                if value in self.ids:
                    self.duplicate_ids.add(value)
                self.ids.add(value)

    def handle_endtag(self, tag):
        if tag == "span":
            self.translated_span = False

    def handle_data(self, data):
        self.copy.append(data)


def resolve_route(path):
    relative = unquote(path).lstrip("/")
    direct = (SITE / relative).resolve()
    if not direct.is_relative_to(SITE.resolve()):
        return None
    options = (direct, direct / "index.html", direct.with_suffix(".html")) if relative else (SITE / "index.html",)
    return next((option for option in options if option.is_file()), None)


def verify():
    errors = []
    payloads = {}
    markup = {}
    required = [
        *(SITE / page for page in PAGES), SITE / "styles.css",
        *(SITE / "js" / f"{module}.js" for module in MODULES),
        *(SITE / "i18n" / f"{language}.json" for language in LANGUAGES),
        *(SITE / "assets/logos" / f"{logo}.png" for logo in LOGOS),
        *(SITE / "assets" / name for name in ("dogukan-hero.jpg", "dogukan-portrait.jpg", "curious-earth-logo.png",
                                                   "ai-mascot.png")),
        *(SITE / "assets" / name for name in ICONS), SITE / "css/kaizen-motion.css", SITE / "css/contact.css", SITE / "css/community.css",
        *(SITE / "assets/crypto" / f"{name}.png" for name in CRYPTO_ICONS),
        *(SITE / "assets/topics" / f"{name}.png" for name in TOPIC_ICONS),
        *(SITE / "js/gargantua" / f"{name}.js" for name in GARGANTUA_MODULES),
        SITE / "assets/project-x-sky.webp",
        SITE / "public_metrics.json", SITE / "media_kit_fallback.json", SITE / "assistant_ideas.json", SITE / "tweets_feed.json",
        ROOT / "wrangler.jsonc", WORKER,
    ]
    for path in required:
        if not path.is_file():
            errors.append(f"Missing {path.relative_to(ROOT)}")

    def check_copy(copy, where):
        for label, pattern in FORBIDDEN.items():
            if pattern.search(copy):
                errors.append(f"{where}: forbidden {label}")

    def reject_nonfinite(token):
        raise ValueError(f"non-finite JSON number {token}")

    def check_path(reference, where, page=None):
        parsed = urlsplit(reference)
        if parsed.scheme in {"https", "mailto"}:
            return
        if parsed.scheme or parsed.netloc or (parsed.path and not parsed.path.startswith("/")):
            errors.append(f"{where}: expected root-relative path {reference}")
            return
        target = resolve_route(parsed.path) if parsed.path else page
        if target is None:
            errors.append(f"{where}: unresolved path {reference}")
        elif parsed.fragment and target in markup and unquote(parsed.fragment) not in markup[target].ids:
            errors.append(f"{where}: unresolved fragment {reference}")

    text_files = [path for path in SITE.rglob("*") if path.suffix in {".html", ".js", ".css", ".json", ".jsonc"}]
    legacy_files = [path for path in ROOT.iterdir() if path.suffix in {".html", ".js", ".css", ".json"}]
    files = sorted(set(text_files + legacy_files + [ROOT / "wrangler.jsonc", WORKER, SITE / "assets/favicon.svg"]))
    texts = {}
    for path in files:
        if not path.is_file():
            continue
        where = path.relative_to(ROOT)
        try:
            source = path.read_text(encoding="utf-8-sig")
        except UnicodeError as error:
            errors.append(f"{where}: invalid UTF-8 ({error})")
            continue
        texts[path] = source
        if path in legacy_files:
            check_copy(source, where)
            continue
        if path.suffix in {".json", ".jsonc"}:
            try:
                payloads[path] = json.loads(source, parse_constant=reject_nonfinite)
                check_copy(json.dumps(payloads[path], ensure_ascii=False), where)
            except ValueError as error:
                errors.append(f"{where}: invalid JSON ({error})")
        elif path.suffix == ".html":
            check_copy(source, where)
            parsed = Markup()
            parsed.feed(source)
            markup[path] = parsed
            check_copy(" ".join(parsed.copy + [value for _, value in parsed.paths]), where)
            if parsed.duplicate_ids:
                errors.append(f"{where}: duplicate IDs {', '.join(sorted(parsed.duplicate_ids))}")
        else:
            check_copy(source, where)

    if payloads.get(ROOT / "wrangler.jsonc") != EXPECTED_WRANGLER:
        errors.append("wrangler.jsonc: routing or asset settings differ from the V5 contract")

    ideas = payloads.get(SITE / "assistant_ideas.json")
    if not isinstance(ideas, dict) or any(
        not isinstance(ideas.get(key), list) or not ideas[key] or not all(
            isinstance(item, dict) and item.get("title") for item in ideas[key]
        ) for key in ("aktif_kampanyalar", "yaklasan_belgesel_fikirleri")
    ):
        errors.append("assistant_ideas.json: expected campaign and documentary idea lists")
    pngs = (*ICONS[1:], *(f"logos/{name}.png" for name in LOGOS), *(f"crypto/{name}.png" for name in CRYPTO_ICONS), *(f"topics/{name}.png" for name in TOPIC_ICONS))
    for name in pngs:
        icon = SITE / "assets" / name
        if icon.is_file() and icon.read_bytes()[:8] != bytes.fromhex("89504e470d0a1a0a"):
            errors.append(f"{name}: invalid PNG signature")
    if not all(f'"{route}"' in texts.get(WORKER, "") for route in ("/api/geo", "/api/chat", "/api/youtube-live", "/api/suggest-doc", "/api/community/poll", "/api/community/vote", "/api/community/suggestions", "/api/community/suggestions/upvote")):
        errors.append("src/worker.js: missing required API routes")

    shared = texts.get(SITE / "js/shared.js", "")
    if not all(marker in shared for marker in ('function ensureChartJs()', 'rootMargin: "350px"', 'chart.js@4.4.7/dist/chart.umd.min.js')):
        errors.append("site/js/shared.js: missing lazy Chart.js loader")

    for path, parsed in markup.items():
        page = path.relative_to(SITE).as_posix()
        for line, message in parsed.i18n_issues:
            errors.append(f"{page}:{line}: {message}")
        if page in (*MAIN_PAGES, "404.html"):
            checks = (
                ("link", {"rel": "icon", "href": "/assets/favicon.svg"}),
                ("link", {"rel": "icon", "href": "/assets/favicon-32.png", "sizes": "32x32"}),
                ("link", {"rel": "apple-touch-icon", "href": "/assets/apple-touch-icon.png", "sizes": "180x180"}),
            )
            for tag, expected in checks:
                if not any(kind == tag and expected.items() <= attrs.items() for kind, attrs in parsed.tags):
                    errors.append(f"{page}: missing metadata {expected}")

            origin = "https://dogukanhakan.com"
            route = "/404" if page == "404.html" else "/" + page.removesuffix("index.html").rstrip("/")
            image = origin + "/assets/" + OG_IMAGES.get(page, "og-card.png")
            preview = {
                "og:url": origin + route, "og:type": "website", "og:site_name": "Doğukan Hakan",
                "og:image": image, "og:image:width": "1200", "og:image:height": "630",
                "twitter:card": "summary_large_image", "twitter:image": image,
            }
            for key in (*preview, *PREVIEW_TEXT):
                attribute = "property" if key.startswith("og:") else "name"
                values = [attrs.get("content", "") for tag, attrs in parsed.tags
                          if tag == "meta" and attrs.get(attribute) == key]
                if len(values) != 1 or not values[0].strip():
                    errors.append(f"{page}: expected one non-empty {key}")
                elif key in preview and values[0] != preview[key]:
                    errors.append(f"{page}: expected {key}={preview[key]}")
            about_links = [attrs for kind, attrs in parsed.tags if kind == "a" and attrs.get("href") == "/about"]
            if len(about_links) < 2:
                errors.append(f"{page}: missing About navigation links")
            pills = [attrs for kind, attrs in parsed.tags if kind == "a" and attrs.get("href") == "/project-x"]
            if not all(any(variant in pill.get("class", "").split() for pill in pills)
                       for variant in ("project-desktop", "project-mobile")):
                errors.append(f"{page}: missing desktop or mobile Project X link")
        if page == "about/index.html" and not any(
            tag == "link" and attrs.get("rel") == "canonical" and attrs.get("href") == "https://dogukanhakan.com/about"
            for tag, attrs in parsed.tags
        ):
            errors.append(f"{page}: missing About canonical URL")
        if page in MAIN_PAGES and not any(tag == "body" and attrs.get("data-page") for tag, attrs in parsed.tags):
            errors.append(f"{page}: missing concierge page marker")
        if page == "project-x/index.html":
            if any(tag == "body" and "data-page" in attrs for tag, attrs in parsed.tags):
                errors.append(f"{page}: unexpected concierge page marker")
            if not any(tag == "meta" and attrs.get("name") == "robots" and attrs.get("content") == "noindex, nofollow"
                       for tag, attrs in parsed.tags):
                errors.append(f"{page}: missing noindex, nofollow metadata")
        for line, reference in parsed.paths:
            check_path(reference, f"{path.relative_to(ROOT)}:{line}", path)
        if any("chart.js" in script.casefold() or "chart.umd" in script.casefold() for script in parsed.scripts):
            errors.append(f"{page}: load Chart.js through shared.js")

    contact = texts.get(SITE / "contact/index.html", "")
    addresses = re.findall(r'<code class="pay-addr-full" dir="ltr">([^<]+)</code>', contact)
    if tuple(addresses) != PAYMENT_ADDRESSES:
        errors.append("contact/index.html: crypto payment addresses differ from the V6 contract")
    if re.search(r"payment-bank-(?:header|grid)|\bTR\d{2}\s?\d{4}\b", contact):
        errors.append("contact/index.html: bank/IBAN markup or account number must stay hidden")

    media_kit_html = texts.get(SITE / "media-kit/index.html", "")
    for banned_kit in ("30M+", "1.42M", "First-3 Case-Study Pilot", "Peak Monthly Reach", "Top Documentary Views"):
        if banned_kit in media_kit_html:
            errors.append(f"media-kit/index.html: removed peak/pilot wording still present ({banned_kit})")
    for required_static in ("91,534", "1.52M", "41,621", "855,094", "21,626", "552,836", "28,281", "106,861", "€150", "€95", "€250", "€75"):
        if required_static not in media_kit_html:
            errors.append(f"media-kit/index.html: missing static HTML figure ({required_static})")
    if re.search(r">(?:\u22ef|\u2026)<", media_kit_html):
        errors.append("media-kit/index.html: contains JS-only ellipsis placeholder instead of static text")

    known_keys = set().union(*(page.keys for page in markup.values()))
    for path, source in texts.items():
        if path in legacy_files:
            continue
        if path.suffix == ".js":
            modules = re.findall(r'''\b(?:from\s+|import\s*(?:\(\s*)?)["']([^"']+)''', source)
            literals = re.findall(r'''["'](/[a-zA-Z0-9_./-]+\.(?:js|json|png|webp|jpg|css))["']''', source)
            for reference in set(modules + literals):
                if reference.startswith("."):
                    if not (path.parent / reference).is_file():
                        errors.append(f"{path.relative_to(ROOT)}: unresolved import {reference}")
                else:
                    check_path(reference, path.relative_to(ROOT))
            known_keys.update(re.findall(r'''\bt\(["']([a-zA-Z]+\.[a-zA-Z][\w.-]*)["']\s*[,)]''', source))
        if path.suffix == ".css":
            for reference in re.findall(r'''url\(\s*["']?([^"')]+)''', source):
                check_path(reference.strip(), path.relative_to(ROOT))

    known_keys.update(
        f"assistant.{page}{kind}{index}"
        for page in ("home", "community", "media-kit", "curious-earth", "about", "contact")
        for kind in ("Greeting", "Prompt") for index in range(1, 4)
    )
    known_keys.update(f"season.{season}" for season in ("halloween", "blackfriday", "newyear", "day", "days"))
    known_keys.update(f"assistant.{mode}Copy" for mode in ("direct", "limited", "rate", "offline"))

    for case in ("wave", "yurt", "platform"):
        known_keys.update(f"decision.{case}{ending}" for ending in
                          ("Tab", "Title", "Question", "Option1", "Option2", "Option3", "Explain"))
    known_keys.update(METRIC_FORMATTERS)
    known_keys.update(f"contact.{kind}" for kind in ("sponsor", "studio", "ai"))
    known_keys.update(f"contact.{kind}" for kind in ("bankHeading", "bankRecipient", "bankUsd", "bankEur", "bankTry"))
    for category in ("science", "engineering", "nature", "ancient", "climate"):
        known_keys.add(f"suggest.hint.{category}")
    for season in ("halloween", "blackfriday", "newyear"):
        known_keys.add(f"kit.season.{season}")
    known_keys.update(f"suggest.{state}" for state in ("received", "duplicate", "invalid", "limited", "offline"))
    known_keys.update(("kit.scopeDe", "kit.scopeEn", "kit.scopeEs", "kit.scopeTr", "kit.scopeGlobal", "kit.scopeHybrid",
                       "kit.pkg.de", "kit.pkg.en", "kit.pkg.es", "kit.pkg.tr", "kit.pkg.global", "kit.pkg.hybrid",
                       "assistant.questionCopied", "assistant.questionCopyError", "suggest.send", "suggest.sending",
                       "decision.right", "decision.wrong"))
    known_keys.update(f"community.{k}" for k in (
        "voteSaved", "voteError", "rateLimited", "reqSaved", "reqDuplicate", "spamBlocked",
        "reqInvalid", "reqError", "updateVote", "voting", "maxThree", "selectedCount",
        "noRequests", "statusOpen", "statusQueued", "statusPublished", "anon"
    ))
    for opt_id in (
        "finance_money", "business_economy", "survival_stories", "natural_disasters",
        "psychology", "human_body", "medicine_longevity", "micro_world",
        "history_moments", "ancient_mysteries", "space", "animals_nature",
        "ai_systems", "mega_engineering"
    ):
        known_keys.add(f"poll.opt.{opt_id}.label")
        known_keys.add(f"poll.opt.{opt_id}.desc")

    base = payloads.get(SITE / "i18n/en.json", {})
    base = base if isinstance(base, dict) else {}
    for language in LANGUAGES:
        dictionary = payloads.get(SITE / "i18n" / f"{language}.json")
        if not isinstance(dictionary, dict):
            errors.append(f"i18n/{language}.json: expected a translation object")
            continue
        absent = (known_keys | base.keys()) - dictionary.keys()
        extra = dictionary.keys() - base.keys()
        blank = sorted(key for key, value in dictionary.items() if not isinstance(value, str) or not value.strip())
        wrong_tokens = sorted(
            key for key, value in dictionary.items() if key in base and isinstance(value, str)
            and isinstance(base[key], str) and sorted(re.findall(r"\{\w+\}", value)) != sorted(re.findall(r"\{\w+\}", base[key]))
        )
        obsolete = sorted(key for key in dictionary if key.startswith(("hook.", "home.phase")) or key == "home.replay")
        for key in METRIC_FORMATTERS:
            value = dictionary.get(key)
            if not isinstance(value, str) or re.findall(r"\{\w+\}", value) != ["{count}"]:
                errors.append(f"i18n/{language}.json: expected one {{count}} in {key}")
        if obsolete:
            errors.append(f"i18n/{language}.json: obsolete keys {obsolete}")
        unused_contact = {key for key in dictionary if key.startswith("contact.") and key not in known_keys}
        if unused_contact:
            errors.append(f"i18n/{language}.json: unregistered Contact keys {sorted(unused_contact)}")
        if absent or extra or blank or wrong_tokens:
            errors.append(f"i18n/{language}.json: missing {sorted(absent)}, extra {sorted(extra)}, blank {blank}, placeholders {wrong_tokens}")

    poster_count = 0
    video_count = 0
    for name in ("public_metrics.json", "media_kit_fallback.json"):
        data = payloads.get(SITE / name)
        if not isinstance(data, dict) or data.get("schema_version") != "3.0":
            errors.append(f"{name}: expected a V3 metrics object")
            continue
        items = data.get("instagram_top_posts", {}).get("items", [])
        for item in items:
            poster = item.get("poster", "")
            if not re.fullmatch(r"/assets/covers/[\w-]+\.webp", poster) or Path(poster).stem != item.get("shortcode"):
                errors.append(f"{name}: invalid Reel poster {poster!r}")
            else:
                check_path(poster, name)
        for channel in data.get("social", {}).get("channels", []):
            logo = channel.get("platform")
            if logo not in LOGOS:
                errors.append(f"{name}: unknown platform logo {logo!r}")
            else:
                check_path(f"/assets/logos/{logo}.png", name)
        youtube = [item for channel in data.get("youtube", {}).values() for field in ("top_videos", "top_documentaries")
                   for item in channel.get(field, {}).get("items", [])]
        for item in youtube:
            thumbnail = urlsplit(item.get("thumbnail_url") or "")
            if not re.fullmatch(r"[\w-]{11}", item.get("id") or "") or thumbnail.scheme != "https" or thumbnail.hostname not in {"i.ytimg.com", "img.youtube.com"}:
                errors.append(f"{name}: invalid YouTube video/poster pair {item.get('id')!r}")
        if name == "public_metrics.json":
            studio = data.get("studio_ecosystem")
            if not isinstance(studio, dict):
                errors.append(f"{name}: expected a studio_ecosystem object")
            else:
                for key in STUDIO_COUNTS:
                    value = studio.get(key)
                    if type(value) is not int or value < 0:
                        errors.append(f"{name}: expected a non-negative integer for studio_ecosystem.{key}")
            films = data.get("youtube", {}).get("curious_earth1", {}).get("top_documentaries", {}).get("items", [])
            if len({item.get("id") for item in films if item.get("format") == "longform" and item.get("id")}) < 9:
                errors.append(f"{name}: expected at least 9 unique Curious Earth documentaries")
            poster_count = len(items)
            video_count = len(youtube)
    feed = payloads.get(SITE / "tweets_feed.json")
    if not isinstance(feed, dict) or not isinstance(feed.get("items"), list):
        errors.append("tweets_feed.json: expected a feed with an items list")
    else:
        for item in feed["items"]:
            path = item.get("image", "") if isinstance(item, dict) else ""
            if re.fullmatch(r"/assets/tweets/tweet-[1-3]\.webp", path):
                check_path(path, "tweets_feed.json")
            else:
                errors.append("tweets_feed.json: invalid tweet image path")
    if errors:
        print(f"FAIL | {len(errors)} issue(s)")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"PASS | 0 issues | {len(markup)} pages, {len(LANGUAGES)} locales, {len(LOGOS)} logos, {len(ICONS)} favicon/OG assets, Worker config, {poster_count} local Reel covers, {video_count} YouTube poster URLs")
    return 0


if __name__ == "__main__":
    sys.exit(verify())
