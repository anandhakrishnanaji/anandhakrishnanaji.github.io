#!/usr/bin/env python3
"""Make a 1200x630 social preview card for a post, or for the whole site.

  python3 tools/social-card.py _posts/2026-12-18-introducing-ente-mcp.md --code "decrypted on your machine"
  python3 tools/social-card.py --site

A post card is written to assets/img/headers/<post file name>.jpg (with "&" dropped)
and reads the title, first category and date from the post's front matter.
The site card is written to assets/img/site-preview.jpg.
Needs Pillow: python3 -m pip install pillow
"""
import argparse, math, os, re, sys
from datetime import datetime
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "tools", "fonts")
W, H = 1200, 630
BG, FG, MUTED, ACCENT = (27, 27, 30), (236, 236, 240), (160, 162, 170), (138, 180, 248)


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


def dots(d, cx, cy, radius, x0, y1, strength):
    for x in range(x0, W + 20, 22):
        for y in range(-10, y1, 22):
            a = max(0, 1 - math.hypot(x - cx, y - cy) / radius)
            if a <= 0:
                continue
            s = 1.1 + 2.5 * a * (math.sin(x * 0.05 + y * 0.03) * 0.5 + 0.5)
            c = tuple(int(BG[i] + (ACCENT[i] - BG[i]) * a * strength) for i in range(3))
            d.ellipse([x - s, y - s, x + s, y + s], fill=c)


def footer(d, right):
    d.rectangle([80, 520, 128, 524], fill=ACCENT)
    d.text((80, 540), "anandhakris.com", font=font("DejaVuSansMono.ttf", 26), fill=ACCENT)
    d.text((W - 80, 540), right, font=font("Inter-Regular.otf", 26), fill=MUTED, anchor="ra")


def site_card(out):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    dots(d, 960, 300, 430, 640, H + 20, 0.85)
    d.text((80, 215), "Anandha Krishnan", font=font("InterDisplay-Bold.otf", 68), fill=FG)
    d.text((80, 307), "Software engineer at BigBinary", font=font("Inter-Medium.otf", 32), fill=FG)
    d.text((80, 353), "Rails · React · Go · Python · self-hosting", font=font("Inter-Regular.otf", 26), fill=MUTED)
    footer(d, "Kerala, India")
    img.save(out, quality=90, optimize=True, progressive=True)


def front_matter(path):
    text = open(path, encoding="utf-8").read()
    fm = text.split("\n---", 1)[0]
    title = re.search(r'^title:\s*"?(.*?)"?\s*$', fm, re.M).group(1)
    cats = re.search(r"^categories:\s*\[(.*?)\]", fm, re.M)
    cat = cats.group(1).split(",")[0].strip().strip("\"'") if cats else ""
    date = datetime.strptime(re.search(r"^date:\s*(\d{4}-\d{2}-\d{2})", fm, re.M).group(1), "%Y-%m-%d")
    return title, cat, f"{date:%b} {date.day}, {date.year}"


def post_card(title, cat, date, code, out):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    dots(d, 1080, 90, 360, 700, 380, 0.7)
    d.text((80, 80), cat.upper(), font=font("Inter-SemiBold.otf", 24), fill=ACCENT)
    size = 64
    while True:  # shrink until the title fits on three lines
        tf = font("InterDisplay-Bold.otf", size)
        lines, cur = [], ""
        for w in title.split():
            t = (cur + " " + w).strip()
            if d.textlength(t, font=tf) <= 1000:
                cur = t
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
        if len(lines) <= 3:
            break
        size -= 4
    y = 128
    for ln in lines:
        d.text((80, y), ln, font=tf, fill=FG)
        y += int(size * 1.18)
    if code:
        mono = font("DejaVuSansMono.ttf", 28)
        y += 26
        d.rounded_rectangle([80, y, 120 + d.textlength(code, font=mono), y + 56], radius=10,
                            fill=(38, 39, 44), outline=(58, 60, 68))
        d.text((100, y + 12), code, font=mono, fill=ACCENT)
    footer(d, date)
    img.save(out, quality=90, optimize=True, progressive=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("post", nargs="?", help="path to a file in _posts/")
    p.add_argument("--code", default="", help="short code snippet or phrase shown under the title")
    p.add_argument("--site", action="store_true", help="make the site-wide card instead")
    p.add_argument("-o", "--out", help="output path (default: see above)")
    a = p.parse_args()
    if a.site:
        out = a.out or os.path.join(ROOT, "assets", "img", "site-preview.jpg")
        site_card(out)
    elif a.post:
        name = os.path.splitext(os.path.basename(a.post))[0].replace("&", "").replace("--", "-")
        out = a.out or os.path.join(ROOT, "assets", "img", "headers", name + ".jpg")
        post_card(*front_matter(a.post), a.code, out)
    else:
        p.error("give a post path or --site")
    print(os.path.relpath(out, ROOT))


if __name__ == "__main__":
    sys.exit(main())
