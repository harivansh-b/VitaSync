"""Draws every logo file from one set of numbers. Run: python scripts/make-logo.py (needs Pillow).

The mark is two capsules crossing at 45 degrees. Their overlap forms a drop.
components/Logo.tsx draws the same geometry as SVG.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ASSETS = Path(__file__).resolve().parents[1] / "assets"
IMAGES = ASSETS / "images"
TEAL, MINT, DEEP, PAPER = "#0F766E", "#5CC8BD", "#12343B", "#F4F8F7"
R, D = 23.0, 20.7  # capsule radius and lobe offset, in a 100-unit box
CX, CY = 50.0, 60.35
SS = 4  # supersampling


def mark(size, left=TEAL, right=MINT, drop=DEEP):
    n = size * SS
    k = n / 100

    def capsule(direction):
        mask = Image.new("L", (n, n), 0)
        draw = ImageDraw.Draw(mask)
        x, y = CX + direction * D, CY - D
        for px, py in ((CX, CY), (x, y)):
            draw.ellipse([(px - R) * k, (py - R) * k, (px + R) * k, (py + R) * k], fill=255)
        o = R / 2 ** 0.5
        s = direction
        draw.polygon([((px + a * o) * k, (py + b * o) * k) for px, py, a, b in ((CX, CY, 1, s), (CX, CY, -1, -s), (x, y, -1, -s), (x, y, 1, s))], fill=255)
        return mask

    a, b = capsule(-1), capsule(1)
    image = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    for colour, mask in ((left, a), (right, b), (drop, ImageChops.multiply(a, b))):
        image.paste(Image.new("RGBA", (n, n), colour), (0, 0), mask)
    return image.resize((size, size), Image.LANCZOS)


def tile(size, share, background=None, **colours):
    canvas = Image.new("RGBA", (size, size), background or (0, 0, 0, 0))
    inner = mark(round(size * share), **colours)
    offset = (size - inner.width) // 2
    canvas.alpha_composite(inner, (offset, offset))
    return canvas


def lockup(ink):
    canvas = Image.new("RGBA", (1240, 320), (0, 0, 0, 0))
    canvas.alpha_composite(mark(300), (10, 10))
    font = ImageFont.truetype(str(ASSETS / "fonts" / "SpaceGrotesk-Bold.ttf"), 184)
    ImageDraw.Draw(canvas).text((340, 160), "VitaSync", font=font, fill=ink, anchor="lm")
    return canvas.crop((0, 0, canvas.getbbox()[2] + 10, 320))


ON_DARK = {"left": "#2BA396", "right": "#9BE3DA", "drop": "#FFFFFF"}
if __name__ == "__main__":
    tile(1024, 0.74, DEEP, **ON_DARK).convert("RGB").save(IMAGES / "icon.png")
    tile(1024, 0.5, **ON_DARK).save(IMAGES / "adaptive-icon.png")  # Android crops to the middle two thirds
    tile(1024, 0.8).save(IMAGES / "splash-icon.png")
    tile(1024, 0.8, **ON_DARK).save(IMAGES / "splash-icon-dark.png")
    tile(48, 1.0).save(IMAGES / "favicon.png")
    lockup(DEEP).save(IMAGES / "logo.png")
