#!/usr/bin/env python3
"""
Generate the 1200 x 630 Open Graph / social sharing card.

Run from the project root:

    python scripts/make_og.py

The card uses Windows system fonts by default so it works without any
downloads. If you want the exact site typeface, install Space Grotesk and
JetBrains Mono locally and point DISPLAY_FONT / MONO_FONT at the .ttf files.
"""

from __future__ import annotations

import os
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images" / "og-cover.png"

W, H = 1200, 630
BG = (17, 17, 17)
INK = (245, 245, 245)
MUTED = (153, 153, 153)
DIM = (85, 85, 85)
LINE = (42, 42, 42)
ACCENT = (197, 255, 65)

DISPLAY_FONT = os.environ.get(
    "DISPLAY_FONT", r"C:\Windows\Fonts\seguisb.ttf"
)
MONO_FONT = os.environ.get("MONO_FONT", r"C:\Windows\Fonts\consola.ttf")


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", size)


def tracked(draw: ImageDraw.ImageDraw, xy, text, fnt, fill, tracking=0.0):
    """Draw text with letter-spacing, returning the final x position."""
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=fnt, fill=fill)
        x += draw.textlength(char, font=fnt) + tracking
    return x


def main() -> None:
    image = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(image)

    # A very light, deterministic grain so the flat black has some tooth.
    rng = random.Random(7)
    for _ in range(9000):
        x = rng.randrange(W)
        y = rng.randrange(H)
        value = rng.randrange(18, 32)
        image.putpixel((x, y), (value, value, value))

    display = font(DISPLAY_FONT, 158)
    mono_lg = font(MONO_FONT, 21)
    mono_md = font(MONO_FONT, 17)
    mono_sm = font(MONO_FONT, 14)

    # Top rule + folio.
    draw.rectangle((64, 70, 130, 72), fill=ACCENT)
    right = "PORTFOLIO / 2026"
    right_width = draw.textlength(right, font=mono_sm)
    draw.text((W - 64 - right_width, 64), right, font=mono_sm, fill=DIM)

    # Eyebrow.
    tracked(draw, (64, 146), "ASPIRING SOFTWARE DEVELOPER", mono_lg, MUTED, 2.2)

    # Name. The period is the accent.
    name = "KAFEEL A"
    draw.text((62, 190), name, font=display, fill=INK)
    name_width = draw.textlength(name, font=display)
    draw.text((62 + name_width + 4, 190), ".", font=display, fill=ACCENT)

    # Statement.
    tracked(
        draw,
        (64, 436),
        "TURNING CURIOSITY INTO CODE.",
        mono_md,
        MUTED,
        3.4,
    )

    # Bottom rule with a lime segment.
    draw.rectangle((64, 534, W - 64, 535), fill=LINE)
    draw.rectangle((64, 534, 254, 535), fill=ACCENT)

    # Footer annotations.
    draw.text((64, 558), "TRICHY, TAMIL NADU, INDIA", font=mono_sm, fill=DIM)
    footer = "SOFTWARE / DESIGN / CURIOSITY"
    footer_width = draw.textlength(footer, font=mono_sm)
    draw.text((W - 64 - footer_width, 558), footer, font=mono_sm, fill=DIM)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT, "PNG", optimize=True)
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
