"""Publish approved posts to the ExamStdy Facebook Page (facebook.com/examstdy)
and Instagram (@examstdy) through Meta's Graph API.

  (from the repo root; PY=marketing/examstdy/.venv/bin/python)
  $PY marketing/examstdy/tools/meta.py check
  $PY marketing/examstdy/tools/meta.py setup-token --user-token <short-lived token from Graph API Explorer>
  $PY marketing/examstdy/tools/meta.py lint marketing/examstdy/posts/<folder>        # local checks only, no network
  $PY marketing/examstdy/tools/meta.py approve marketing/examstdy/posts/<folder>     # owner's decision, recorded
  $PY marketing/examstdy/tools/meta.py publish marketing/examstdy/posts/<folder> --to facebook|instagram|both
  $PY marketing/examstdy/tools/meta.py recent

A post folder (posts/<date>-<slug>/) holds the image (post.json "image"),
caption-facebook.txt (may carry links), caption-instagram.txt (no links:
"link in bio"), alt-text.txt (both platforms) and post.json (status
draft/approved/published, published IDs).

Settings and secrets come from environment variables first, then
marketing/examstdy/.env (gitignored; see .env.example). Nothing is sent
without `publish`, and `publish` refuses posts whose post.json is not
"approved", posts changed since approval, and posts that fail the content
guard (exam trademarks, boost wording). There is no boost or promote
function, by design. Tokens are never printed.
"""
import argparse
import datetime as dt
import hashlib
import json
import mimetypes
import os
import re
import sys
import time
from pathlib import Path

import requests

BASE = Path(__file__).resolve().parents[1]  # marketing/examstdy
ENV = BASE / ".env"

PAGE_NAME = "ExamStdy"   # setup-token picks the Page with this name
IG_USERNAME = "examstdy"  # and refuses a linked Instagram account other than this

# Values that must never appear in output (see redact). META_USER_TOKEN and
# META_LONG_USER_TOKEN only live in this process during setup-token.
SECRET_NAMES = ("META_PAGE_TOKEN", "META_ADS_TOKEN", "META_APP_SECRET", "META_USER_TOKEN", "META_LONG_USER_TOKEN")

POST_FILES = {"facebook": "caption-facebook.txt", "instagram": "caption-instagram.txt"}
ALT_FILE = "alt-text.txt"
STATUSES = ("draft", "approved", "published")
IG_MAX_CAPTION, IG_MAX_HASHTAGS, ALT_MAX = 2200, 30, 1000  # Instagram's limits (alt_text: 1000)

# Trademark rule: no third-party test names on any ExamStdy surface. Matched
# case-insensitively as whole words (so "CSAT" and "assets" pass), and as the
# start of a hashtag (#satprep, #greprep).
TRADEMARKS = [
    ("GRE", re.compile(r"(?<![a-z0-9])gre(?![a-z0-9])|#gre\w*", re.I)),
    ("SAT", re.compile(r"(?<![a-z0-9])sat(?![a-z0-9])|#sat\w*", re.I)),
    ("PSAT", re.compile(r"(?<![a-z0-9])psat(?![a-z0-9])|#psat\w*", re.I)),
    ("ETS", re.compile(r"(?<![a-z0-9])ets(?![a-z0-9])|#ets\w*", re.I)),
    ("College Board", re.compile(r"college\s*board", re.I)),
]
# Organic posts are never boosted, and never talk about boosting (or "boost
# your rank": brand-voice.md bans outcome claims)
BOOST = re.compile(r"boost", re.I)
URL = re.compile(r"https?://|www\.", re.I)


class GraphError(SystemExit):
    """A failed Graph API call. A SystemExit, so the command-line tools stop
    with the message."""


def load_env():
    """Environment variables win; marketing/examstdy/.env fills in what is missing."""
    if ENV.exists():
        for line in ENV.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                k, v = line.split("=", 1)
                if v.strip():
                    os.environ.setdefault(k.strip(), v.strip())


def redact(text: str) -> str:
    """Remove any secret value (tokens, keys) from text before it is printed."""
    text = str(text)
    for name in SECRET_NAMES:
        val = os.environ.get(name)
        if val and len(val) >= 8:
            text = text.replace(val, f"<{name}>")
    return text


def graph(method, path, **params):
    ver = os.environ.get("META_GRAPH_VERSION", "v26.0")
    files = params.pop("files", None)
    try:
        r = requests.request(method, f"https://graph.facebook.com/{ver}/{path}",
                             params=params if method == "GET" else None,
                             data=None if method == "GET" else params, files=files, timeout=120)
    except requests.RequestException as e:
        # The exception text contains the URL, and GET URLs carry the token
        raise GraphError(f"Graph API unreachable on {path.split('?')[0]}: {type(e).__name__}") from None
    try:
        body = r.json() if r.headers.get("content-type", "").startswith(("application/json", "text/javascript")) else {}
    except ValueError:
        body = {}
    if r.status_code >= 400 or "error" in body:
        err = body.get("error", {})
        detail = err.get("error_user_msg") or err.get("error_user_title")
        raise GraphError(redact(f"Graph API error on {path}: {err.get('message', r.text[:300])} "
                                f"(code {err.get('code')})" + (f": {detail}" if detail else "")))
    return body


def need(*names):
    missing = [n for n in names if not os.environ.get(n)]
    if missing:
        sys.exit(f"Missing {', '.join(missing)}: set as environment variables or in marketing/examstdy/.env")


def save_env(updates: dict):
    lines = ENV.read_text().splitlines() if ENV.exists() else []
    keys = set()
    for i, line in enumerate(lines):
        k = line.split("=", 1)[0].strip()
        if k in updates:
            lines[i] = f"{k}={updates[k]}"
            keys.add(k)
    lines += [f"{k}={v}" for k, v in updates.items() if k not in keys]
    ENV.write_text("\n".join(lines) + "\n")
    os.chmod(ENV, 0o600)


# ---------------------------------------------------------------- content guard

def content_problems(text: str, label: str = "") -> list:
    """Trademark and boost problems in one public text (caption, alt text, ad copy)."""
    out = []
    pre = f"{label}: " if label else ""
    for name, pat in TRADEMARKS:
        hits = sorted({m.group(0) for m in pat.finditer(text or "")})
        if hits:
            out.append(f"{pre}names {name} ({', '.join(repr(h) for h in hits)}): third-party exam trademarks "
                       "never appear on ExamStdy surfaces")
    hits = sorted({m.group(0) for m in BOOST.finditer(text or "")})
    if hits:
        out.append(f"{pre}mentions boosting ({', '.join(repr(h) for h in hits)}): never boost, never say boost")
    return out


def pick_page(pages: list, name: str = PAGE_NAME):
    """The Page whose name is `name` (case and spaces ignored), or None."""
    want = name.lower().replace(" ", "")
    return next((p for p in pages if (p.get("name") or "").lower().replace(" ", "") == want), None)


# ---------------------------------------------------------------- post folders

def read_text(folder: Path, name: str) -> str:
    p = folder / name
    return p.read_text(encoding="utf-8").strip() if p.exists() else ""


def load_post(folder: Path) -> dict:
    meta = json.loads((Path(folder) / "post.json").read_text(encoding="utf-8"))
    meta.setdefault("published", {})
    return meta


def save_post(folder: Path, meta):
    (Path(folder) / "post.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def image_path(folder: Path, meta: dict) -> Path:
    return Path(folder) / meta.get("image", "image.png")


def content_hash(folder: Path, meta: dict) -> str:
    """One hash over the image, both captions and the alt text: what the owner approved."""
    h = hashlib.sha256()
    img = image_path(folder, meta)
    h.update(img.read_bytes() if img.exists() else b"")
    for name in (*POST_FILES.values(), ALT_FILE):
        h.update(b"\0" + read_text(folder, name).encode("utf-8"))
    return h.hexdigest()


def post_problems(folder: Path) -> list:
    """Everything that stops a post from being approved or published (no network)."""
    folder = Path(folder)
    try:
        meta = load_post(folder)
    except (OSError, ValueError) as e:
        return [f"post.json unreadable: {type(e).__name__}"]
    out = []
    if meta.get("status") not in STATUSES:
        out.append(f"post.json status {meta.get('status')!r} is not one of {', '.join(STATUSES)}")
    img = image_path(folder, meta)
    if not img.exists():
        out.append(f"image {img.name} is missing")
    elif img.suffix.lower() not in (".png", ".jpg", ".jpeg"):
        out.append(f"image {img.name} must be PNG or JPEG")
    texts = {p: read_text(folder, f) for p, f in POST_FILES.items()}
    alt = read_text(folder, ALT_FILE)
    for p, f in POST_FILES.items():
        if not texts[p]:
            out.append(f"{f} is missing or empty")
        out += content_problems(texts[p], f)
    if not alt:
        out.append(f"{ALT_FILE} is missing or empty")
    out += content_problems(alt, ALT_FILE)
    ig = texts["instagram"]
    if URL.search(ig):
        out.append("caption-instagram.txt has a link: links aren't clickable on Instagram, say 'link in bio'")
    if len(ig) > IG_MAX_CAPTION:
        out.append(f"caption-instagram.txt is {len(ig)} characters (Instagram max {IG_MAX_CAPTION})")
    if len(re.findall(r"#\w+", ig)) > IG_MAX_HASHTAGS:
        out.append(f"caption-instagram.txt has more than {IG_MAX_HASHTAGS} hashtags")
    if len(alt) > ALT_MAX:
        out.append(f"{ALT_FILE} is {len(alt)} characters (Instagram max {ALT_MAX})")
    return out


def cmd_lint(a):
    problems = post_problems(Path(a.folder))
    if problems:
        sys.exit(f"{Path(a.folder).name}: " + "\n  ".join(["problems:"] + problems))
    print(f"{Path(a.folder).name}: OK")


def cmd_approve(a):
    folder = Path(a.folder)
    problems = post_problems(folder)
    if problems:
        sys.exit("Not approved, fix first: " + "; ".join(problems))
    meta = load_post(folder)
    meta["status"] = "approved"
    meta["approved"] = dt.datetime.now().isoformat(timespec="seconds")
    meta["approved_hash"] = content_hash(folder, meta)
    save_post(folder, meta)
    print(f"Approved {folder.name}")


def publish_gate(folder: Path) -> dict:
    """The post's meta if it may be published; otherwise exits with the reason."""
    meta = load_post(folder)
    if meta.get("status") not in ("approved", "published"):
        sys.exit(f"{folder.name} is '{meta.get('status')}'. The owner must approve it first (meta.py approve).")
    problems = post_problems(folder)
    if problems:
        sys.exit(f"{folder.name} not published: " + "; ".join(problems))
    if meta.get("approved_hash") != content_hash(folder, meta):
        sys.exit(f"{folder.name} changed after it was approved (image, caption or alt text). "
                 "The owner must approve it again.")
    return meta


# ---------------------------------------------------------------- Graph calls

def check_ig(ig: dict | None) -> str | None:
    """Why a Page's linked Instagram account is not @examstdy, or None."""
    if not ig:
        return "no Instagram account is linked to the Page"
    if (ig.get("username") or "").lower() != IG_USERNAME:
        return f"the Page's linked Instagram is @{ig.get('username')}, not @{IG_USERNAME}"
    return None


def cmd_setup_token(a):
    """Short-lived user token -> long-lived user token -> non-expiring Page token."""
    need("META_APP_ID", "META_APP_SECRET")
    os.environ["META_USER_TOKEN"] = a.user_token  # so redact() hides it in any error
    long_user = graph("GET", "oauth/access_token", grant_type="fb_exchange_token",
                      client_id=os.environ["META_APP_ID"], client_secret=os.environ["META_APP_SECRET"],
                      fb_exchange_token=a.user_token)["access_token"]
    os.environ["META_LONG_USER_TOKEN"] = long_user
    pages = graph("GET", "me/accounts", access_token=long_user, fields="id,name,access_token").get("data", [])
    page = pick_page(pages)
    if not page:
        sys.exit(f"The token can't see the {PAGE_NAME} Page. Pages visible: "
                 + (", ".join(p.get("name", "?") for p in pages) or "none"))
    ig = graph("GET", page["id"], access_token=page["access_token"],
               fields="instagram_business_account{id,username}").get("instagram_business_account")
    problem = check_ig(ig)
    if ig and problem:  # a wrong account linked: save nothing
        sys.exit(f"Nothing saved: {problem}. Link @{IG_USERNAME} to the Page first.")
    save_env({"META_PAGE_ID": page["id"], "META_PAGE_TOKEN": page["access_token"],
              "META_IG_USER_ID": ig["id"] if ig else ""})
    print(f"Saved Page {page['name']} ({page['id']})"
          + (f" and Instagram @{ig['username']} ({ig['id']})" if ig else "; no Instagram linked to the Page")
          + " to marketing/examstdy/.env (token not shown)")


def cmd_check(_):
    need("META_PAGE_ID", "META_PAGE_TOKEN")
    tok = os.environ["META_PAGE_TOKEN"]
    page = graph("GET", os.environ["META_PAGE_ID"], access_token=tok,
                 fields="name,link,followers_count,instagram_business_account{id,username,followers_count}")
    print(f"Facebook Page: {page['name']} · {page.get('followers_count', 0)} followers · {page.get('link')}")
    if pick_page([page]) is None:
        print(f"Warning: META_PAGE_ID is not the {PAGE_NAME} Page")
    ig = page.get("instagram_business_account")
    if ig:
        print(f"Instagram: @{ig['username']} ({ig['id']}) · {ig.get('followers_count', 0)} followers")
        if check_ig(ig):
            print(f"Warning: {check_ig(ig)}")
        if os.environ.get("META_IG_USER_ID") not in (None, "", ig["id"]):
            print("Warning: META_IG_USER_ID in marketing/examstdy/.env differs from the linked account")
    else:
        print("Instagram: none linked to the Page")


def _file(image: Path):
    return {"source": (image.name, image.read_bytes(), mimetypes.guess_type(image.name)[0] or "image/jpeg")}


def publish_facebook(image: Path, caption: str, alt: str):
    """A photo post on the Page. alt_text_custom is the Page photo's alt text
    (Graph API reference: Page /photos)."""
    r = graph("POST", f"{os.environ['META_PAGE_ID']}/photos", access_token=os.environ["META_PAGE_TOKEN"],
              message=caption, alt_text_custom=alt, files=_file(image))
    return r.get("post_id") or r["id"]


def public_image_url(image: Path) -> str:
    """Instagram fetches images by URL (JPEG): upload an unpublished photo to
    the Page and use its CDN address (Meta serves it as JPEG; nothing appears
    on the Page)."""
    tok = os.environ["META_PAGE_TOKEN"]
    photo = graph("POST", f"{os.environ['META_PAGE_ID']}/photos", access_token=tok, published="false",
                  files=_file(image))
    return graph("GET", photo["id"], access_token=tok, fields="images")["images"][0]["source"]


def publish_instagram(image: Path, caption: str, alt: str):
    """An image post on Instagram. alt_text is supported for image posts on
    /<IG_ID>/media since 24 Mar 2025 (not Reels or Stories), max 1000 characters."""
    need("META_IG_USER_ID")
    tok, ig = os.environ["META_PAGE_TOKEN"], os.environ["META_IG_USER_ID"]
    container = graph("POST", f"{ig}/media", access_token=tok, image_url=public_image_url(image),
                      caption=caption, alt_text=alt)["id"]
    for _ in range(30):
        status = graph("GET", container, access_token=tok, fields="status_code")["status_code"]
        if status == "FINISHED":
            break
        if status in ("ERROR", "EXPIRED"):
            raise GraphError(f"Instagram could not process the image ({status})")
        time.sleep(4)
    else:
        raise GraphError("Instagram did not finish processing the image in 2 minutes")
    return graph("POST", f"{ig}/media_publish", access_token=tok, creation_id=container)["id"]


def cmd_publish(a):
    folder = Path(a.folder)
    meta = publish_gate(folder)
    need("META_PAGE_ID", "META_PAGE_TOKEN")
    alt = read_text(folder, ALT_FILE)
    targets = ["facebook", "instagram"] if a.to == "both" else [a.to]
    for t in targets:
        if t in meta["published"]:
            print(f"Already on {t}: {meta['published'][t]['id']} (skipped)")
            continue
        text = read_text(folder, POST_FILES[t])
        pid = (publish_facebook if t == "facebook" else publish_instagram)(image_path(folder, meta), text, alt)
        meta["published"][t] = {"id": pid, "at": dt.datetime.now().isoformat(timespec="seconds")}
        meta["status"] = "published"
        save_post(folder, meta)
        print(f"Published to {t}: {pid}")


def cmd_recent(_):
    need("META_PAGE_ID", "META_PAGE_TOKEN")
    tok = os.environ["META_PAGE_TOKEN"]
    for p in graph("GET", f"{os.environ['META_PAGE_ID']}/posts", access_token=tok, limit=5,
                   fields="created_time,message,permalink_url").get("data", []):
        print("FB", p["created_time"][:16], (p.get("message") or "").split("\n")[0][:70], p.get("permalink_url", ""))
    if os.environ.get("META_IG_USER_ID"):
        for m in graph("GET", f"{os.environ['META_IG_USER_ID']}/media", access_token=tok, limit=5,
                       fields="timestamp,caption,permalink,like_count,comments_count").get("data", []):
            print("IG", m["timestamp"][:16], (m.get("caption") or "").split("\n")[0][:70],
                  f"likes {m.get('like_count', 0)} comments {m.get('comments_count', 0)}", m.get("permalink", ""))


def main():
    load_env()
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check").set_defaults(fn=cmd_check)
    s = sub.add_parser("setup-token")
    s.add_argument("--user-token", required=True)
    s.set_defaults(fn=cmd_setup_token)
    for name, fn in (("lint", cmd_lint), ("approve", cmd_approve)):
        s = sub.add_parser(name)
        s.add_argument("folder")
        s.set_defaults(fn=fn)
    s = sub.add_parser("publish")
    s.add_argument("folder")
    s.add_argument("--to", choices=["facebook", "instagram", "both"], required=True)
    s.set_defaults(fn=cmd_publish)
    sub.add_parser("recent").set_defaults(fn=cmd_recent)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
