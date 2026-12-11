"""Draws every logo file from one set of numbers. Run: python scripts/make-logo.py (needs Pillow and fonttools).

The mark is two capsules crossing at 45 degrees. Their overlap forms a drop.
components/Logo.tsx draws the same geometry as SVG.
"""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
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


def lockup(ink, **colours):
    canvas = Image.new("RGBA", (1240, 320), (0, 0, 0, 0))
    canvas.alpha_composite(mark(300, **colours), (10, 10))
    font = ImageFont.truetype(str(ASSETS / "fonts" / "SpaceGrotesk-Bold.ttf"), 184)
    ImageDraw.Draw(canvas).text((340, 160), "VitaSync", font=font, fill=ink, anchor="lm")
    return canvas.crop((0, 0, canvas.getbbox()[2] + 10, 320))


def mark_svg(left=TEAL, right=MINT, drop=DEEP):
    o, top = R / 2 ** 0.5, CY - R * 2 ** 0.5
    line = '<path d="M{} {}L{:.2f} {:.2f}" stroke="{}" stroke-width="{:g}" stroke-linecap="round"/>'
    return (line.format(CX, CY, CX - D, CY - D, left, 2 * R) + line.format(CX, CY, CX + D, CY - D, right, 2 * R)
            + f'<path d="M{CX} {top:.2f}L{CX + o:.2f} {CY - o:.2f}A{R:g} {R:g} 0 1 1 {CX - o:.2f} {CY - o:.2f}Z" fill="{drop}"/>')


def save_svg(name, width, height, body):
    (IMAGES / name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:g} {height:g}" fill="none" role="img" aria-label="VitaSync">{body}</svg>\n', encoding="utf-8", newline="\n")


def lockup_svg(name, ink, **colours):
    """The name is drawn as outlines, so the file looks the same without the font."""
    font = TTFont(ASSETS / "fonts" / "SpaceGrotesk-Bold.ttf")
    glyphs, names, metrics = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
    scale, x = 184 / font["head"].unitsPerEm, 340
    baseline = 160 + (font["hhea"].ascent + font["hhea"].descent) / 2 * scale
    pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
    for letter in "VitaSync":
        glyph = names[ord(letter)]
        glyphs[glyph].draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
        x += metrics[glyph][0] * scale
    save_svg(name, round(x + 10), 320, f'<g transform="translate(10 10) scale(3)">{mark_svg(**colours)}</g><path d="{pen.getCommands()}" fill="{ink}"/>')


ON_DARK = {"left": "#2BA396", "right": "#9BE3DA", "drop": "#FFFFFF"}
if __name__ == "__main__":
    tile(1024, 0.74, DEEP, **ON_DARK).convert("RGB").save(IMAGES / "icon.png")
    tile(1024, 0.5, **ON_DARK).save(IMAGES / "adaptive-icon.png")  # Android crops to the middle two thirds
    tile(1024, 0.8).save(IMAGES / "splash-icon.png")
    tile(1024, 0.8, **ON_DARK).save(IMAGES / "splash-icon-dark.png")
    tile(48, 1.0).save(IMAGES / "favicon.png")
    lockup(DEEP).save(IMAGES / "logo.png")
    lockup(PAPER, **ON_DARK).save(IMAGES / "logo-dark.png")
    tile(1024, 1.0).save(IMAGES / "logo-mark.png")
    tile(1024, 1.0, **ON_DARK).save(IMAGES / "logo-mark-dark.png")
    save_svg("logo-mark.svg", 100, 100, mark_svg())
    save_svg("logo-mark-dark.svg", 100, 100, mark_svg(**ON_DARK))
    lockup_svg("logo.svg", DEEP)
    lockup_svg("logo-dark.svg", PAPER, **ON_DARK)
