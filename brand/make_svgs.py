"""Writes the Biomedle logo SVGs into this folder. Run: python3 make_svgs.py"""
import math, os

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)

BG = '#0f1412'
INK = '#e9f0ea'
ACCENT = '#2FA32B'  # temperate broadleaf forest in the dark theme (BIOME_COLORS_DARK in src/game/biomes.js)
# Ring 1: desert pink, grassland yellow, forest green, tundra blue. Clockwise from 12 o'clock.
SEGS = [(37, '#FA647F'), (22, '#F6FC38'), (21, ACCENT), (20, '#4C82B6')]
# On white or light backgrounds only: the yellow slice turns gold so it doesn't vanish. No tile.
SEGS_LIGHT = [(37, '#FA647F'), (22, '#E2C200'), (21, ACCENT), (20, '#4C82B6')]


def pt(cx, cy, r, frac):
    a = frac * 2 * math.pi - math.pi / 2
    return cx + r * math.cos(a), cy + r * math.sin(a)


def seg_path(cx, cy, ro, ri, f0, f1):
    big = 1 if f1 - f0 > 0.5 else 0
    x0, y0 = pt(cx, cy, ro, f0); x1, y1 = pt(cx, cy, ro, f1)
    x2, y2 = pt(cx, cy, ri, f1); x3, y3 = pt(cx, cy, ri, f0)
    return (f'M{x0:.3f} {y0:.3f}A{ro} {ro} 0 {big} 1 {x1:.3f} {y1:.3f}'
            f'L{x2:.3f} {y2:.3f}A{ri} {ri} 0 {big} 0 {x3:.3f} {y3:.3f}Z')


def ring(cx=32, cy=32, ro=25.5, ri=12.5, mono=None, segs=None):
    if mono:
        return (f'<path fill="{mono}" fill-rule="evenodd" d="M{cx} {cy - ro}a{ro} {ro} 0 1 1 0 {2 * ro}a{ro} {ro} 0 1 1 0 {-2 * ro}Z'
                f'M{cx} {cy - ri}a{ri} {ri} 0 1 0 0 {2 * ri}a{ri} {ri} 0 1 0 0 {-2 * ri}Z"/>')
    at, parts = 0, []
    for share, col in segs or SEGS:
        parts.append(f'<path fill="{col}" d="{seg_path(cx, cy, ro, ri, at / 100, (at + share) / 100)}"/>')
        at += share
    return ''.join(parts)


def svg(body, w=64, h=64):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>\n'


TILE = f'<rect width="64" height="64" rx="14" fill="{BG}"/>'
FULL = f'<rect width="64" height="64" fill="{BG}"/>'

files = {
    # Primary mark: ring on the dark rounded tile. Also the favicon.
    'biomedle-mark.svg': svg(TILE + ring()),
    # Ring alone, transparent, for use on the site's own dark backgrounds.
    'biomedle-ring.svg': svg(ring(ro=31, ri=15.2)),
    # Ring alone for white or light backgrounds: gold slice, no tile.
    'biomedle-ring-light.svg': svg(ring(ro=31, ri=15.2, segs=SEGS_LIGHT)),
    # One-colour versions for stamps, embroidery, single-ink print.
    'biomedle-ring-mono-white.svg': svg(ring(ro=31, ri=15.2, mono='#ffffff')),
    'biomedle-ring-mono-black.svg': svg(ring(ro=31, ri=15.2, mono=BG)),
    # Full-bleed square for iOS (it rounds corners itself) and Android maskable (ring inside the 80% safe zone).
    'icon-full.svg': svg(FULL + ring(ro=22, ri=10.8)),
    'icon-maskable.svg': svg(FULL + ring(ro=19, ri=9.3)),
}

# Horizontal lockups: mark + wordmark. Text stays live (system sans), so use the PNGs where fonts may differ.
WORD = ('<text x="{x}" y="45" font-family="Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif" '
        'font-weight="800" font-size="34" letter-spacing="-0.6" fill="{ink}">Biome<tspan fill="{acc}">dle</tspan></text>')
files['biomedle-lockup-dark.svg'] = svg(f'<rect width="250" height="64" fill="{BG}"/>' + ring() + WORD.format(x=70, ink=INK, acc=ACCENT), 250, 64)
files['biomedle-lockup-light.svg'] = svg(f'<rect width="250" height="64" fill="#ffffff"/>' + ring(ro=27, ri=13.25, segs=SEGS_LIGHT) + WORD.format(x=70, ink=BG, acc='#2b8238'), 250, 64)

for name, text in files.items():
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(text)
print('\n'.join(sorted(files)))
