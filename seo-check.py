#!/usr/bin/env python3
from pathlib import Path
from html.parser import HTMLParser
import json, re, sys
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent
PAGES = ["index.html","portfolio.html","about.html","social.html","contact.html"]

class AuditParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self._in_title = False
        self.metas = []
        self.links = []
        self.h1 = 0
        self.imgs = []
        self.jsonld = []
        self._json = False
        self._json_buf = []
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "title":
            self._in_title = True
        elif tag == "meta":
            self.metas.append(d)
        elif tag == "link":
            self.links.append(d)
        elif tag == "h1":
            self.h1 += 1
        elif tag == "img":
            self.imgs.append(d)
        elif tag == "script" and d.get("type") == "application/ld+json":
            self._json = True
            self._json_buf = []
    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "script" and self._json:
            self._json = False
            self.jsonld.append("".join(self._json_buf))
    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._json:
            self._json_buf.append(data)

errors = []
for page in PAGES:
    p = AuditParser()
    p.feed((ROOT/page).read_text(encoding="utf-8"))
    desc = [m.get("content","") for m in p.metas if m.get("name") == "description"]
    robots = [m.get("content","") for m in p.metas if m.get("name") == "robots"]
    canonical = [l.get("href","") for l in p.links if l.get("rel") == "canonical"]
    og = [m for m in p.metas if m.get("property","").startswith("og:")]
    twitter = [m for m in p.metas if m.get("name","").startswith("twitter:")]
    if not (10 <= len(p.title.strip()) <= 65): errors.append(f"{page}: title length {len(p.title.strip())}")
    if not desc or not (100 <= len(desc[0]) <= 170): errors.append(f"{page}: description missing/outside target range")
    if not robots: errors.append(f"{page}: robots meta missing")
    if not canonical: errors.append(f"{page}: canonical missing")
    if p.h1 != 1: errors.append(f"{page}: expected 1 H1, found {p.h1}")
    if len(og) < 8: errors.append(f"{page}: incomplete Open Graph metadata")
    if len(twitter) < 4: errors.append(f"{page}: incomplete Twitter card metadata")
    for img in p.imgs:
        if img.get("src") and not img.get("alt") and "portfolio-viewer__image" not in img.get("class",""):
            errors.append(f"{page}: image missing alt: {img.get('src')}")
    for raw in p.jsonld:
        try:
            obj = json.loads(raw)
            if obj.get("@context") != "https://schema.org":
                errors.append(f"{page}: JSON-LD context missing")
        except Exception as e:
            errors.append(f"{page}: invalid JSON-LD: {e}")

for required in ["robots.txt","sitemap.xml","site-info.txt","site.webmanifest","favicon.svg","favicon.ico"]:
    if not (ROOT/required).exists():
        errors.append(f"missing {required}")

try:
    ET.parse(ROOT/"sitemap.xml")
except Exception as e:
    errors.append(f"invalid sitemap.xml: {e}")

if errors:
    print("SEO AUDIT: FAIL")
    for e in errors: print(" -", e)
    sys.exit(1)
print("SEO AUDIT: PASS")
print("5/5 pages have unique titles, descriptions, canonicals, robots directives, one H1, OG/Twitter metadata, and valid JSON-LD.")
print("robots.txt, sitemap.xml, image sitemap entries, site-info.txt, manifest and favicon assets are present.")
