#!/usr/bin/env python3
"""Build the offline Singapore photo guide and reference archive with Python 3."""

import argparse
import base64
import csv
import html
import json
import re
import struct
import time
import zipfile
from http.client import IncompleteRead
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlencode, urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
PROMPT = "Singapore-Game-Prompt.txt"
GUIDE = "Singapore-Photo-Guide.html"
PACK = "Singapore-Reference-Pack.zip"
API = "https://commons.wikimedia.org/w/api.php?"
AGENT = "SingaporeTourReferenceBuilder/1.0 (local architecture study; Python urllib)"


def table(filename, fields=None):
    with (ROOT / filename).open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream, delimiter="\t")
        if fields and reader.fieldnames != fields.split():
            raise ValueError(f"Expected columns {fields} in {filename}")
        rows = list(reader)
    if not rows or any(None in row or None in row.values() for row in rows):
        raise ValueError(f"Missing or malformed rows in {filename}")
    return rows


def file_title(source):
    url = urlsplit(source)
    path = unquote(url.path).replace("_", " ")
    if url.hostname != "commons.wikimedia.org" or not path.startswith("/wiki/File:"):
        raise ValueError(f"Expected a Commons file page, got {source}")
    return path[len("/wiki/"):]


def fetch(url, metadata=False):
    """Rate-limit both API and media requests, honouring retry delays."""
    if urlsplit(url).scheme != "https" or urlsplit(url).hostname not in {
        "commons.wikimedia.org", "upload.wikimedia.org", "thumb.wikimedia.org"
    }:
        raise ValueError("Expected an HTTPS Wikimedia URL")
    delay = 1 if metadata else 2
    for attempt in range(5):
        time.sleep(delay)
        delay = 4 * 2 ** attempt
        try:
            with urlopen(Request(url, headers={"User-Agent": AGENT}), timeout=60) as response:
                raw = response.read()
            if not metadata:
                return raw
            result = json.loads(raw)
            if "error" not in result:
                return result["query"]
            error = result["error"]
            if error["code"] not in ("maxlag", "ratelimited", "readonly"):
                raise RuntimeError(error.get("info", error["code"]))
        except HTTPError as exc:
            if exc.code not in (408, 429, 500, 502, 503, 504):
                raise
            retry = exc.headers.get("Retry-After", "")
            if retry.isdigit():
                delay = max(delay, int(retry))
        except (URLError, TimeoutError, IncompleteRead, ConnectionError):
            if attempt == 4:
                raise
    raise RuntimeError(f"Wikimedia is busy. Retry later with the same cache. URL {url}")


def fill_metadata(rows, cache):
    missing = [r for r in rows if not (cache / (r["id"] + ".json")).exists()]
    for start in range(0, len(missing), 10):
        batch = missing[start:start + 10]
        titles = [file_title(r["source"]) for r in batch]
        query = fetch(API + urlencode(dict(
            action="query", format="json", maxlag=5, titles="|".join(titles),
            prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=1280,
            iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist|Attribution|DateTimeOriginal",
        )), metadata=True)
        names = {n["from"]: n["to"] for n in query.get("normalized", [])}
        pages = {p["title"]: p for p in query["pages"].values()}
        for row, title in zip(batch, titles):
            page = pages.get(names.get(title, title), {})
            if not page.get("imageinfo"):
                raise ValueError(f"Missing Commons image. Check {row['source']}")
            info = page["imageinfo"][0]
            (cache / (row["id"] + ".json")).write_text(json.dumps(info), encoding="utf-8")


def dimensions(data):
    """Read the JPEG frame header so an accidental thumbnail cannot pass for photo 01."""
    if data.startswith(b"\xff\xd8\xff") and b"\xff\xd9" in data[-128:]:
        offset = 2
        while offset + 9 <= len(data) and data[offset] == 255:
            marker = data[offset + 1]
            if marker in (0xC0, 0xC1, 0xC2):
                height, width = struct.unpack_from(">HH", data, offset + 5)
                return width, height
            offset += 2 + int.from_bytes(data[offset + 2:offset + 4], "big")
    raise ValueError("Expected a complete JPEG photograph")


def photo(row, cache, offline=False):
    number = row["id"]
    info = json.loads((cache / (number + ".json")).read_text(encoding="utf-8"))
    title = file_title(row["source"])
    if title != file_title(info["descriptionurl"]):
        raise ValueError(f"Photo {number} metadata is for another file. Refresh this cache entry.")
    width, height = info["width"], info["height"]
    if number == "01" and (width, height) != (8192, 4096):
        raise ValueError("Photo 01 must be the full spherical 8192 × 4096 panorama")
    preview = number != "01" and width > 1280
    path = cache / (number + ".jpg")
    cached = offline or path.exists()
    data = path.read_bytes() if cached else fetch(info["thumburl" if preview else "url"])
    w, h = dimensions(data)
    if w != (1280 if preview else width) or abs(h - w * height / width) > 1:
        raise ValueError(f"Unexpected image dimensions for photo {number}: {w} × {h}")
    if not cached:
        path.write_bytes(data)

    def field(name):
        raw = info["extmetadata"].get(name, {}).get("value", "")
        return " ".join(html.unescape(re.sub(r"<[^>]*>", " ", raw)).split())

    credit = field("Attribution") or field("Artist")
    credit = re.sub(r" \.$", "", credit.split(" from ")[0]).replace("( ", "(").replace(" )", ")")
    if "CEphoto" in credit and "Uwe Aranas" in credit:
        credit = "Photo by CEphoto, Uwe Aranas"
    if "Diego Delso" in credit:
        credit = "Diego Delso, delso.photo"
    if number == "21" and "Dietmar Rabich" in credit:
        credit = "Dietmar Rabich / Wikimedia Commons"
    source_title = title[5:]
    if number in {"03", "10", "17", "22", "28", "34", "44", "45"}:
        cited = re.sub(r"^(originally posted to Flickr as |Flickr *: *)", "", field("Credit")).rstrip(" .")
        source_title = cited + " · " + source_title
    if number == "62":
        # Retain the original Flickr title with the Commons file name.
        source_title = "Entrance to Marina Bay Sands · " + source_title
    licence = field("LicenseShortName")
    link = field("LicenseUrl").replace("http://", "https://", 1)
    if not link and licence == "Public domain":
        link = row["source"] + "#Licensing"
    if not credit or not licence or not link.startswith("https://"):
        raise ValueError(f"Check the credit and licence for photo {number} before distribution.")
    year = re.search(r"\b(?:19|20)\d{2}\b", field("DateTimeOriginal"))
    item = dict(row, sourceTitle=source_title, credit=credit, license=licence, licenseUrl=link,
                year=year.group() if year else "Undated", original=info["url"].split("?")[0],
                width=width, height=height, src="data:image/jpeg;base64," + base64.b64encode(data).decode("ascii"))
    label = re.sub(r"[^\w -]+", " ", row["title"])
    filename = f"Photos/{number} - {' '.join(label.split())[:95]}.jpg"
    change = "Wikimedia downscaled preview" if preview else "Original dimensions"
    index = f"""{number}   {row['title']}  /  {row['group']}
{row['note']}

    File       {filename}
    Title      {source_title}
    Credit     {credit}  ({item['year']})
    Licence    {licence}   {link}
    Supplied   {w} × {h} px, {change}. No further edits.
    Original   {width} × {height} px
    Source     {row['source']}
    Full JPEG  {item['original']}"""
    return item, filename, data, index


def embedded(value):
    return json.dumps(value, separators=(",", ":")).replace("<", r"\u003c")


def build(cache, out, offline):
    rows = table("photos.tsv", "id group title note source")
    if [r["id"] for r in rows] != [f"{i:02}" for i in range(1, 72)]:
        raise ValueError("Expected photos 01 through 71 in order")
    research = table("research.tsv", "section title url note")
    anchors = table("anchors.tsv")
    prompt = (ROOT / "prompt.txt").read_text(encoding="utf-8")
    template = (ROOT / "viewer.html").read_text(encoding="utf-8")
    items, index = [], ["Singapore  /  Photograph credits and visual references"]
    values = {"__SG_PROMPT__": prompt, "__SG_RESEARCH__": research,
              "__SG_ANCHORS__": anchors, "__SG_PAYLOAD__": items}
    for marker in values:
        if template.count(marker) != 1:
            raise ValueError(f"Expected one {marker} in viewer.html")
    if offline:
        missing = [r["id"] + ext for r in rows for ext in (".jpg", ".json")
                   if not (cache / (r["id"] + ext)).is_file()]
        if missing:
            raise FileNotFoundError("Missing offline cache files: " + ", ".join(missing))
    else:
        cache.mkdir(parents=True, exist_ok=True)
        fill_metadata(rows, cache)

    sources = ["Singapore  /  Research sources"]
    previous = None
    for ref in research:
        if ref["section"] != previous:
            previous = ref["section"]
            sources.append(f"\n\n{previous.upper()}\n{'─' * len(previous)}")
        sources.append(f"\n{ref['title']}\n{ref['note']}\n{ref['url']}")

    readme = f"""Singapore  /  Marina Bay to Kallang

Start with {PROMPT} and attach the relevant numbered photographs
to your game development tool. The Photos folder contains {len(rows)} real references.
Photo 01 is a full spherical panorama. View it in a 360° viewer to compare
sightlines. Photos record different dates. Check the dates before combining
details, especially temporary structures and works along the waterfront.

Photo-Index.txt pairs each file with its author, licence, source, capture year,
dimensions and notes. Follow the source links for full-resolution originals.
Keep these credits with the images and follow each licence when sharing
or adapting photographs. Research-Sources.txt lists the supporting sources.
Use anchors.tsv for landmark locations and MAP-LICENCE.md for map credits
and conditions of use.

This is a design brief and photo collection. A playable game requires a
separate build in a game engine.
"""
    out.mkdir(parents=True, exist_ok=True)
    staging = out / (PACK + ".part")
    try:
        with zipfile.ZipFile(staging, "w") as archive:
            for row in rows:
                item, name, data, entry = photo(row, cache, offline)
                archive.writestr(name, data)
                items.append(item)
                index.append(entry)
            archive.writestr(PROMPT, prompt)
            archive.writestr("Photo-Index.txt", "\n\n\n".join(index) + "\n")
            archive.writestr("Research-Sources.txt", "\n".join(sources) + "\n")
            archive.writestr("README.txt", readme)
            for filename in ("anchors.tsv", "MAP-LICENCE.md"):
                archive.writestr(filename, (ROOT / filename).read_bytes())
        guide = re.sub("|".join(values), lambda m: embedded(values[m.group()]), template)
        (out / GUIDE).write_text(guide, encoding="utf-8")
        (out / PROMPT).write_text(prompt, encoding="utf-8")
        staging.replace(out / PACK)
    finally:
        if staging.exists():
            staging.unlink()
    print(f"Built {len(items)} photos and {len(research)} research sources in {out}")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=ROOT / ".cache")
    cli.add_argument("--offline", action="store_true", help="Require all JPEGs and metadata locally")
    cli.add_argument("--out", type=Path, default=ROOT / "dist")
    args = cli.parse_args()
    build(args.cache, args.out, args.offline)
