import argparse
import json
import time
from collections import deque
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlsplit, urldefrag
from urllib.request import urlopen
from urllib.robotparser import RobotFileParser

from markdownify import markdownify
from scrapling import Selector


def valid(url):
    parts = urlsplit(url)
    return (
        parts.scheme in ("http", "https") and parts.hostname and parts.username is None
    )


def collect(mode, target, limit):
    if mode == "search":
        from ddgs import DDGS

        hits = DDGS(timeout=10).text(target, max_results=limit)
        queue = deque(hit["href"] for hit in hits[:limit])
    else:
        queue = deque([target])
    seen, pages, errors, rules = set(), [], [], {}
    while queue and len(seen) < limit:
        url = queue.popleft()
        if url in seen or not valid(url):
            continue
        seen.add(url)
        origin = urlsplit(url).netloc
        try:
            if origin not in rules:
                policy = RobotFileParser(urljoin(url, "/robots.txt"))
                policy.read()
                rules[origin] = policy
            if not rules[origin].can_fetch("Python-urllib", url):
                raise ValueError("Blocked by robots.txt")
            if len(seen) > 1:
                time.sleep(1)
            with urlopen(url, timeout=15) as response:
                base = response.url
                if response.headers.get_content_type() != "text/html":
                    raise ValueError("Expected HTML")
                html = response.read(5_000_001)
                if len(html) > 5_000_000:
                    raise ValueError("HTML exceeds 5 MB")
            doc = Selector(html)
            links = list(
                dict.fromkeys(
                    link
                    for href in doc.css("a::attr(href)").getall()
                    if valid(link := urldefrag(urljoin(base, href))[0])
                )
            )
            if mode in ("map", "crawl"):
                queue.extend(link for link in links if urlsplit(link).netloc == origin)
            if mode == "map":
                pages.append(base)
            else:
                content = doc.css("main, article") or doc.css("body")
                pages.append(
                    dict(
                        url=base,
                        title=doc.css("title::text").get(),
                        markdown=markdownify(
                            content[0].html_content, strip=["script", "style"]
                        ).strip(),
                        links=links,
                    )
                )
        except Exception as exc:
            errors.append(dict(url=url, error=str(exc)))
    return dict(pages=pages, errors=errors)


if __name__ == "__main__":
    import socket

    socket.setdefaulttimeout(15)
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["scrape", "map", "crawl", "search"])
    parser.add_argument("target")
    parser.add_argument("limit", nargs="?", type=int)
    args = parser.parse_args()
    if args.mode != "search" and not valid(args.target):
        parser.error("Expected HTTP(S) URL without credentials")
    if args.limit is not None and (args.mode == "scrape" or not 1 <= args.limit <= 100):
        parser.error("Limit must be 1-100 for map, crawl or search only")
    result = collect(
        args.mode, args.target, args.limit or (1 if args.mode == "scrape" else 5)
    )
    path = Path("cache/web") / f"{args.mode}-{time.time_ns()}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(
            dict(
                mode=args.mode,
                target=args.target,
                fetchedAt=datetime.now(timezone.utc).isoformat(),
                result=result,
            ),
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf8",
    )
    print(path, len(result["pages"]), "pages,", len(result["errors"]), "errors")
    if not result["pages"]:
        raise SystemExit(str(result["errors"][:1] or "No results"))
