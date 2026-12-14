"""Read one public FxTwitter v2 resource as JSON, without login or redirects."""

import argparse
import json
import re
import sys
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

API = "https://api.fxtwitter.com/2"
HOSTS = {"x.com", "twitter.com", "mobile.twitter.com", "mobile.x.com",
         "fxtwitter.com", "fixupx.com"}
HANDLE = r"[A-Za-z0-9_]{1,15}"
POST_ID = r"[0-9]{2,20}"
POST_MODES = ("status", "thread", "conversation")
PROFILE_MODES = ("profile", "statuses")


def identify(target):
    if re.fullmatch(POST_ID, target):
        return "status", target
    if re.fullmatch("@" + HANDLE, target):
        return "profile", target[1:]
    url = urlsplit(target if target.lower().startswith(("https://", "http://")) else "https://" + target)
    host = url.netloc.lower().removeprefix("www.")
    if url.scheme not in ("http", "https") or host not in HOSTS:
        raise ValueError("expected a Twitter/X URL, numeric post ID or @handle")
    post = re.fullmatch(
        rf"/(?:{HANDLE}/|i/web/)?status(?:es)?/({POST_ID})(?:/(?:photo|video)/[0-9]+)?/?",
        url.path)
    if post:
        return "status", post[1]
    profile = re.fullmatch(rf"/({HANDLE})/?", url.path)
    if profile and profile[1].lower() not in {"home", "search", "explore", "messages", "settings",
                                             "notifications", "i", "compose", "login", "intent"}:
        return "profile", profile[1]
    raise ValueError("expected a public post or profile path")


def endpoint(target, mode=None, count=None, cursor=None, lang=None):
    kind, key = identify(target)
    mode = mode or kind
    if kind == "status" and mode in POST_MODES:
        path = f"{mode}/{key}"
    elif kind == "profile" and mode in PROFILE_MODES:
        path = f"profile/{key}" + ("/statuses" if mode == "statuses" else "")
    else:
        raise ValueError("mode does not match the target")
    if count is not None and (mode != "statuses" or not 1 <= count <= 100):
        raise ValueError("--count requires statuses and a value from 1 to 100")
    if cursor is not None and mode not in ("conversation", "statuses"):
        raise ValueError("--cursor requires conversation or statuses")
    if lang is not None and (mode == "profile" or not re.fullmatch(r"[a-z]{2,3}(-[a-z]{2,4})?", lang)):
        raise ValueError("--lang needs a language like ja or zh-cn and a post endpoint")
    query = urlencode({k: v for k, v in dict(count=count, cursor=cursor, lang=lang).items()
                       if v is not None})
    return mode, f"{API}/{path}" + ("?" + query if query else "")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(mode, url):
    request = Request(url, headers={"Accept": "application/json", "User-Agent": "arasan01-stack/twitter"})
    with build_opener(NoRedirect).open(request, timeout=20) as response:
        data = json.load(response)
    if not isinstance(data, dict) or data.get("code") != 200:
        code = data.get("code") if isinstance(data, dict) else None
        raise ValueError(f"FxTwitter returned code {code!r}")
    field, shape = {"profile": ("user", dict), "statuses": ("results", list)}.get(mode, ("status", dict))
    if not isinstance(data.get(field), shape) or (shape is dict and not data[field]):
        raise ValueError(f"missing or invalid {field} payload")
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", help="post or profile URL, post ID or @handle")
    parser.add_argument("--mode", choices=POST_MODES + PROFILE_MODES)
    parser.add_argument("--count", type=int, help="statuses page size, 1 to 100")
    parser.add_argument("--cursor", help="next page of statuses or conversation")
    parser.add_argument("--lang", help="request translation, e.g. ja")
    try:
        data = fetch(*endpoint(**vars(parser.parse_args())))
    except HTTPError as exc:
        retry = exc.headers.get("Retry-After")
        sys.exit(f"FxTwitter HTTP {exc.code}" + (f" (Retry-After: {retry})" if retry else ""))
    except (OSError, ValueError) as exc:
        sys.exit(f"Twitter lookup failed: {exc}")
    print(json.dumps(data, ensure_ascii=False))


if __name__ == "__main__":
    main()
