"""Check the V3 public tree without modifying the metrics pipeline."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
LANGUAGES = ("en", "de", "es", "tr")
PAGES = ("index.html", "media-kit/index.html", "curious-earth/index.html", "contact/index.html", "404.html")
MODULES = ("shared", "home", "media-kit", "curious-earth", "contact")
LOGOS = {
    "instagram", "youtube", "facebook", "tiktok", "tiktok-white",
    "x", "x-white", "threads", "threads-white", "github", "github-white",
}
FORBIDDEN = {
    "personal address": re.compile("dogukanhakann" + r"@gmail\.com", re.I),
    "verification claim": re.compile(r"\bveri" + r"fied\b|\bmavi\s+t[ıi]k\b", re.I),
    "private project name": re.compile(r"\b(?:KPS" + r"S|EXI" + r"T)\b", re.I),
    "em dash": re.compile("\u2014"),
}
PATH_ATTRIBUTES = {"href", "src", "poster", "action"}
I18N_ATTRIBUTES = {"data-i18n", "data-i18n-label", "data-i18n-placeholder", "data-i18n-content"}
EXPECTED_WRANGLER = {
    "name": "dogukan-media-kit",
    "compatibility_date": "2026-11-28",
    "assets": {
        "directory": "./site",
        "html_handling": "drop-trailing-slash",
        "not_found_handling": "404-page",
    },
}


class Markup(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.paths = []
        self.keys = set()
        self.ids = set()
        self.duplicate_ids = set()
        self.scripts = []
        self.copy = []

    def handle_starttag(self, tag, attrs):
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
        *(SITE / "assets" / name for name in ("dogukan-hero.jpg", "dogukan-portrait.jpg", "curious-earth-logo.png")),
        SITE / "public_metrics.json", SITE / "media_kit_fallback.json", ROOT / "wrangler.jsonc",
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
    files = sorted(set(text_files + [ROOT / "wrangler.jsonc"]))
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
        if path.suffix in {".json", ".jsonc"}:
            try:
                payloads[path] = json.loads(source, parse_constant=reject_nonfinite)
                check_copy(json.dumps(payloads[path], ensure_ascii=False), where)
            except ValueError as error:
                errors.append(f"{where}: invalid JSON ({error})")
        elif path.suffix == ".html":
            parsed = Markup()
            parsed.feed(source)
            markup[path] = parsed
            check_copy(" ".join(parsed.copy + [value for _, value in parsed.paths]), where)
            if parsed.duplicate_ids:
                errors.append(f"{where}: duplicate IDs {', '.join(sorted(parsed.duplicate_ids))}")
        else:
            check_copy(source, where)

    if payloads.get(ROOT / "wrangler.jsonc") != EXPECTED_WRANGLER:
        errors.append("wrangler.jsonc: routing or asset settings differ from the V3 contract")

    for path, parsed in markup.items():
        for line, reference in parsed.paths:
            check_path(reference, f"{path.relative_to(ROOT)}:{line}", path)
        charts = [script for script in parsed.scripts if "chart" in script.casefold()]
        expected = path.parent.name in {"media-kit", "curious-earth"}
        if len(charts) != int(expected):
            errors.append(f"{path.relative_to(ROOT)}: unexpected Chart.js loading")

    known_keys = set().union(*(page.keys for page in markup.values()))
    for path, source in texts.items():
        if path.suffix == ".js":
            modules = re.findall(r'''\b(?:from\s+|import\s*(?:\(\s*)?)["']([^"']+)''', source)
            literals = re.findall(r'''["'](/[a-zA-Z0-9_./-]+\.(?:js|json|png|webp|jpg|css))["']''', source)
            for reference in set(modules + literals):
                check_path(reference, path.relative_to(ROOT))
            known_keys.update(re.findall(r'''\bt\(["']([a-zA-Z]+\.[a-zA-Z][\w.-]*)["']\s*[,)]''', source))
        if path.suffix == ".css":
            for reference in re.findall(r'''url\(\s*["']?([^"')]+)''', source):
                check_path(reference.strip(), path.relative_to(ROOT))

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
            and isinstance(base[key], str) and set(re.findall(r"\{\w+\}", value)) != set(re.findall(r"\{\w+\}", base[key]))
        )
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
        youtube = [item for channel in data.get("youtube", {}).values() for item in channel.get("top_videos", {}).get("items", [])]
        for item in youtube:
            thumbnail = urlsplit(item.get("thumbnail_url") or "")
            if not re.fullmatch(r"[\w-]{11}", item.get("id") or "") or thumbnail.scheme != "https" or thumbnail.hostname not in {"i.ytimg.com", "img.youtube.com"}:
                errors.append(f"{name}: invalid YouTube video/poster pair {item.get('id')!r}")
        if name == "public_metrics.json":
            poster_count = len(items)
            video_count = len(youtube)
    if errors:
        print(f"FAIL | {len(errors)} issue(s)")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(f"PASS | {len(markup)} pages, {len(LANGUAGES)} locales, {len(LOGOS)} logos, {poster_count} local Reel covers, {video_count} YouTube poster URLs")
    return 0


if __name__ == "__main__":
    sys.exit(verify())
