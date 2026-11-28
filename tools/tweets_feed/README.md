# tweets_feed

Builds the website tweet feed for @eastblood_tr:
- `site/tweets_feed.json` (schema: updated_at, handle, profile_url, items[id,date,text,url,image])
- `site/assets/tweets/tweet-1..3.webp`: 1200px wide dark-mode X-style cards (avatar, name, blue check, handle, text, tweet's own media, date). No engagement bar, no metrics anywhere (they are never requested or stored).

Only the 3 newest ORIGINAL posts (no replies/retweets; quote posts count). Dates use Europe/Istanbul; `updated_at` is UTC.
`tools/` sits outside `site/` (the Worker serves `./site`), so none of this is deployed.

## Setup
```
python3 -m venv .venv && .venv/bin/pip install -r tools/tweets_feed/requirements.txt
```
Needs google-chrome/chromium installed (Playwright drives it, no browser download).

## Run
1. Get the raw posts JSON (X API v2 `users/:id/tweets` shape, user id 1391704077399171073, `exclude=replies,retweets`, max_results 10,
   post.fields=created_at,text,entities,attachments,referenced_posts, expansions=attachments.media_keys,referenced_posts,
   media.fields=url,type,width,height,preview_image_url,media_key). Do NOT request metrics.
   Grok Bot saves it from the `x` MCP namespace (`get_users_posts`) to a file; alternatively set `X_BEARER_TOKEN` and omit `--posts-json`.
2. `.venv/bin/python tools/tweets_feed/update_feed.py --posts-json posts.json --commit`

If the 3 ids and texts equal the current JSON (and the images exist) it prints `unchanged` and exits 0 with no write and no commit.
`--commit` = `git pull --rebase`, add ONLY the feed JSON + tweet-1..3.webp, commit "tweets feed: update latest 3", push to main.
`--force` re-renders even if unchanged.
