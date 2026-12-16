"""Draw the passport cover's oval scroll cartouche as a standalone SVG, for the site logo.

Reads the quadrant artwork from src/components/entry/ornaments.ts (made by scripts/ornaments.py),
mirrors it four ways like Cartouche() in Heirloom.tsx, and writes a black-on-transparent SVG that
the site uses as a CSS mask (.logo-foil in src/styles/elegant.css), so it takes the gold foil.

Run from the repo root: python scripts/logo_crest.py
"""

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src/components/entry/ornaments.ts"
OUT = ROOT / "public/images/elegant/logo/crest-cartouche.svg"

# Same box as CARTOUCHE in Heirloom.tsx.
W, H = 184, 250
# Hairlines a touch heavier than on the cover, so they survive at header size.
HAIR = 0.7

text = SRC.read_text(encoding="utf-8")
data = json.loads(text[text.index("{") : text.rindex("}") + 1])
part = data["cartouche"]

quad = []
for d in part["shapes"]:
    quad.append(f'<path d="{d}"/>')
for d in part["hair"]:
    quad.append(f'<path d="{d}" fill="none" stroke="#000" stroke-width="{HAIR}"/>')
for x, y, r in part["dots"]:
    quad.append(f'<circle cx="{x}" cy="{y}" r="{r}"/>')
quad_svg = "".join(quad)

groups = "".join(
    f'<g transform="{t}">{quad_svg}</g>' if t else f"<g>{quad_svg}</g>"
    for t in ["", "scale(-1 1)", "scale(1 -1)", "scale(-1 -1)"]
)
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-W / 2} {-H / 2} {W} {H}" width="{W}" height="{H}">'
    f'<g fill="#000">{groups}</g></svg>\n'
)
OUT.write_text(svg, encoding="utf-8")
print(f"wrote {OUT.relative_to(ROOT)} ({len(svg)} bytes)")
