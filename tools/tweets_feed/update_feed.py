#!/usr/bin/env python3
"""Build the website tweet feed for @eastblood_tr.

Reads the latest ORIGINAL posts (no replies / retweets; quote posts included),
writes site/tweets_feed.json and renders one dark-mode X-style card per post
(WITHOUT any engagement bar or metrics) to site/assets/tweets/tweet-N.webp.

Input (one of):
  --posts-json FILE   raw JSON of X API v2 "users/:id/tweets" response
                      (requested with exclude=replies,retweets,
                      post.fields=created_at,text,entities,attachments,referenced_posts,note_post
                      expansions=attachments.media_keys,referenced_posts
                      media.fields=url,type,width,height,preview_image_url,media_key).
                      This is what the Grok Bot routine saves from the `x` MCP namespace.
  (env X_BEARER_TOKEN) if --posts-json is not given, the script calls the X API itself.

If the 3 newest ids + texts equal the current feed (and the card images exist)
the script exits 0 without writing or committing anything.

Needs: python3 + `pip install -r requirements.txt` (playwright, Pillow, requests; use a venv) and google-chrome installed
(Playwright drives the system Chrome, no browser download needed).  No metrics are ever read or written.
"""
import argparse, html, json, os, re, subprocess, sys, tempfile, shutil, datetime as dt
from pathlib import Path
from zoneinfo import ZoneInfo
import requests
from PIL import Image

HANDLE = "eastblood_tr"
NAME = "Dogukan"
PROFILE_URL = f"https://x.com/{HANDLE}"
DEFAULT_AVATAR = "https://pbs.twimg.com/profile_images/2115536801557266433/kfzXqCIU_400x400.jpg"
TZ = ZoneInfo("Europe/Istanbul")   # dates on the card + "date" field use Istanbul time
N_ITEMS = 3
WIDTH = 1200
MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"]
FEED_REL = "site/tweets_feed.json"
IMG_DIR_REL = "site/assets/tweets"
IMG_URL_PREFIX = "/assets/tweets"

CHECK_SVG = ('<svg viewBox="0 0 22 22" width="30" height="30"><path fill="#1d9bf0" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"/></svg>')
PLAY_SVG = '<svg viewBox="0 0 24 24" width="44" height="44"><path fill="#fff" d="M8 5v14l11-7z"/></svg>'


# ---------------------------------------------------------------- data
def load_posts(args):
    if args.posts_json:
        return json.load(open(args.posts_json, encoding="utf-8"))
    tok = os.environ.get("X_BEARER_TOKEN")
    if not tok:
        sys.exit("need --posts-json FILE or X_BEARER_TOKEN env")
    h = {"Authorization": f"Bearer {tok}"}
    uid = requests.get(f"https://api.x.com/2/users/by/username/{HANDLE}", headers=h, timeout=30).json()["data"]["id"]
    r = requests.get(f"https://api.x.com/2/users/{uid}/tweets", headers=h, timeout=30, params={
        "exclude": "replies,retweets", "max_results": 10,
        "tweet.fields": "created_at,text,entities,attachments,referenced_tweets,note_tweet",
        "expansions": "attachments.media_keys,referenced_tweets.id",
        "media.fields": "url,type,width,height,preview_image_url,media_key"})
    r.raise_for_status()
    return r.json()


def unescape_all(t):
    """The API sometimes double-encodes entities (&amp;#x27;): unescape until stable."""
    for _ in range(4):
        n = html.unescape(t)
        if n == t:
            break
        t = n
    return t


def prepare(raw):
    """-> list of dicts (newest first) with id, created(dt), text_json, text_card_html, media list."""
    media = {m["media_key"]: m for m in raw.get("includes", {}).get("media", [])}
    posts = raw["data"]
    # originals only (defensive: drop anything that is a retweet / reply)
    out = []
    for p in sorted(posts, key=lambda p: int(p["id"]), reverse=True):
        refs = [r.get("type") for r in (p.get("referenced_tweets") or p.get("referenced_posts") or [])]
        if "retweeted" in refs or "replied_to" in refs or p["text"].startswith("RT @"):
            continue
        note = p.get("note_post") or p.get("note_tweet") or {}
        text = unescape_all(note.get("text") or p["text"])
        ents = note.get("entities") or p.get("entities") or {}
        card = text
        full = text
        for u in sorted(ents.get("urls", []), key=lambda u: -len(u["url"])):
            if u.get("media_key") or "/photo/" in u.get("expanded_url", "") or "/video/" in u.get("expanded_url", ""):
                full = full.replace(u["url"], "")
                card = card.replace(u["url"], "")
            else:
                full = full.replace(u["url"], u.get("unwound_url") or u["expanded_url"])
                card = card.replace(u["url"], "\x00" + u.get("display_url", u["expanded_url"]) + "\x01")
        full = re.sub(r"[ \t]+\n", "\n", full).strip()
        card = re.sub(r"[ \t]+\n", "\n", card).strip()
        full = re.sub(r"[ \t]{2,}", " ", full)
        card = re.sub(r"[ \t]{2,}", " ", card)
        keys = (p.get("attachments") or {}).get("media_keys", [])
        out.append({
            "id": p["id"],
            "created": dt.datetime.fromisoformat(p["created_at"].replace("Z", "+00:00")),
            "text": full, "card": card,
            "media": [media[k] for k in keys if k in media],
        })
    return out[:N_ITEMS]


def item_of(p, idx):
    return {
        "id": p["id"],
        "date": p["created"].astimezone(TZ).strftime("%Y-%m-%d"),
        "text": p["text"],
        "url": f"{PROFILE_URL}/status/{p['id']}",
        "image": f"{IMG_URL_PREFIX}/tweet-{idx}.webp",
    }


# ---------------------------------------------------------------- rendering
def card_html(p, avatar_path, media_paths):
    esc = html.escape(p["card"])
    esc = re.sub(r"\x00(.*?)\x01", r'<span class="lnk">\1</span>', esc)
    esc = re.sub(r"(?<![\w/&])([#@][\w_]+)", r'<span class="lnk">\1</span>', esc)
    esc = esc.replace("\n", "<br>")
    d = p["created"].astimezone(TZ)
    date = f"{d:%H:%M} · {d.day} {MONTHS[d.month-1]} {d.year}"
    media_html = ""
    if media_paths:
        items = []
        for path, m in media_paths:
            play = f'<div class="play">{PLAY_SVG}</div>' if m["type"] in ("video", "animated_gif") else ""
            items.append(f'<div class="m"><img src="file://{path}">{play}</div>')
        cls = "one" if len(items) == 1 else "grid"
        media_html = f'<div class="media {cls}">{"".join(items[:4])}</div>'
    return f"""<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}}
html,body{{background:#000;width:{WIDTH}px}}
body{{font-family:Inter,"Noto Sans",Roboto,"Noto Color Emoji",sans-serif;color:#e7e9ea;padding:0}}
#card{{width:{WIDTH}px;padding:48px 56px 44px;border:2px solid #2f3336;background:#000}}
.head{{display:flex;align-items:center;gap:22px;margin-bottom:26px}}
.av{{width:92px;height:92px;border-radius:50%;object-fit:cover}}
.nm{{font-weight:700;font-size:34px;display:flex;align-items:center;gap:8px;line-height:1.2}}
.hd{{color:#71767b;font-size:30px;line-height:1.3}}
.txt{{font-size:38px;line-height:1.38;word-wrap:break-word;overflow-wrap:anywhere;white-space:normal}}
.lnk{{color:#1d9bf0}}
.media{{margin-top:30px;border-radius:28px;overflow:hidden;border:2px solid #2f3336}}
.media.one img{{display:block;width:100%;height:auto}}
.media.grid{{display:grid;grid-template-columns:1fr 1fr;gap:4px}}
.media.grid .m img{{width:100%;height:340px;object-fit:cover;display:block}}
.m{{position:relative}}
.play{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:112px;height:112px;border-radius:50%;background:rgba(0,0,0,.65);border:3px solid #fff;display:flex;align-items:center;justify-content:center}}
.date{{margin-top:30px;color:#71767b;font-size:29px}}
</style><div id="card">
<div class="head"><img class="av" src="file://{avatar_path}"><div><div class="nm">{NAME}{CHECK_SVG}</div><div class="hd">@{HANDLE}</div></div></div>
<div class="txt">{esc}</div>{media_html}
<div class="date">{date}</div></div>
<script>window.addEventListener('load',()=>{{document.body.setAttribute('data-h',document.getElementById('card').getBoundingClientRect().height)}})</script>"""


def chrome_path():
    for c in ("google-chrome", "chromium", "chromium-browser", "chrome"):
        if shutil.which(c):
            return shutil.which(c)
    sys.exit("Chrome/Chromium not found")


def render_card(page, p, out_path, tmp, avatar_path):
    media_paths = []
    for i, m in enumerate(p["media"]):
        url = m.get("url") if m["type"] == "photo" else m.get("preview_image_url")
        if not url:
            continue
        r = requests.get(url, timeout=60); r.raise_for_status()
        fp = Path(tmp) / f"m_{p['id']}_{i}.img"; fp.write_bytes(r.content)
        Image.open(fp).verify()
        media_paths.append((str(fp), m))
    hp = Path(tmp) / f"card_{p['id']}.html"
    hp.write_text(card_html(p, avatar_path, media_paths), encoding="utf-8")
    page.goto(f"file://{hp}")
    page.wait_for_load_state("load")
    page.wait_for_function("Array.from(document.images).every(i => i.complete && i.naturalWidth > 0)", timeout=30000)
    page.wait_for_timeout(300)
    h = page.evaluate("Math.ceil(document.getElementById('card').getBoundingClientRect().height)")
    png = Path(tmp) / f"card_{p['id']}.png"
    page.screenshot(path=str(png), clip={"x": 0, "y": 0, "width": WIDTH, "height": h}, full_page=True)
    im = Image.open(png).convert("RGB")
    im.save(out_path, "WEBP", quality=92, method=6)
    return im.size


# ---------------------------------------------------------------- git
def git(repo, *a, check=True):
    return subprocess.run(["git", "-C", str(repo), *a], capture_output=True, text=True, check=check)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=str(Path(__file__).resolve().parents[2]), help="dogukan-media-kit checkout")
    ap.add_argument("--posts-json")
    ap.add_argument("--avatar-url", default=DEFAULT_AVATAR)
    ap.add_argument("--commit", action="store_true", help="git pull --rebase, commit ONLY the feed files, push to main")
    ap.add_argument("--message", default="tweets feed: update latest 3")
    ap.add_argument("--force", action="store_true", help="regenerate even if unchanged")
    a = ap.parse_args()
    repo = Path(a.repo)
    if a.commit:
        git(repo, "pull", "--rebase", "--autostash")

    posts = prepare(load_posts(a))
    if len(posts) < N_ITEMS:
        sys.exit(f"only {len(posts)} original posts found, need {N_ITEMS}; aborting")
    items = [item_of(p, i + 1) for i, p in enumerate(posts)]

    feed_path = repo / FEED_REL
    cur = {}
    if feed_path.exists():
        cur = json.load(open(feed_path, encoding="utf-8"))
    same = ([(i["id"], i["text"]) for i in cur.get("items", [])] == [(i["id"], i["text"]) for i in items]
            and all((repo / IMG_DIR_REL / f"tweet-{n}.webp").exists() for n in range(1, N_ITEMS + 1)))
    if same and not a.force:
        print("unchanged: same 3 ids and texts, nothing written, no commit")
        return 0

    img_dir = repo / IMG_DIR_REL
    img_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        av = Path(tmp) / "avatar.jpg"
        r = requests.get(a.avatar_url, timeout=60); r.raise_for_status(); av.write_bytes(r.content)
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            br = pw.chromium.launch(executable_path=chrome_path(), args=["--no-sandbox", "--disable-gpu", "--allow-file-access-from-files"])
            page = br.new_page(viewport={"width": WIDTH, "height": 1000}, device_scale_factor=1)
            for i, p in enumerate(posts, 1):
                size = render_card(page, p, img_dir / f"tweet-{i}.webp", tmp, str(av))
                print(f"card {i}: {p['id']} {size[0]}x{size[1]}")
            br.close()
    feed = {"updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "handle": f"@{HANDLE}", "profile_url": PROFILE_URL, "items": items}
    feed_path.write_text(json.dumps(feed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote", feed_path)

    if a.commit:
        paths = [FEED_REL] + [f"{IMG_DIR_REL}/tweet-{n}.webp" for n in range(1, N_ITEMS + 1)]
        git(repo, "add", "--", *paths)
        if git(repo, "diff", "--cached", "--quiet", check=False).returncode == 0:
            print("no diff after render, nothing to commit"); return 0
        git(repo, "commit", "-m", a.message, "--", *paths)
        git(repo, "push", "origin", "HEAD:main")
        print("pushed", git(repo, "rev-parse", "HEAD").stdout.strip())
    return 0


if __name__ == "__main__":
    sys.exit(main())
