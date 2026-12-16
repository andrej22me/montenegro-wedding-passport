"""Engraved ornaments for the heirloom passport: the oval scroll cartouche (one quadrant,
mirrored four ways) and the page corners, drawn as tapered burin strokes.
Run: python scripts/ornaments.py <preview.html> <quadrant.svg> src/components/entry/ornaments.ts"""
import math, sys

RX, RY = 70.0, 95.0
OFF = 5.5

def ell(a, off=0.0):
    x, y = (RX + off) * math.cos(a), (RY + off) * math.sin(a)
    tx, ty = -(RX + off) * math.sin(a), (RY + off) * math.cos(a)
    l = math.hypot(tx, ty); tx, ty = tx / l, ty / l
    nx, ny = ty, -tx
    if nx * x + ny * y < 0: nx, ny = -nx, -ny
    return (x, y), (tx, ty), (nx, ny)

def spiral(P, d, side, r0, turns=1.6, shrink=0.66, n=48):
    C = (P[0] + side[0] * r0, P[1] + side[1] * r0)
    T = turns * math.pi
    pts = []
    for i in range(1, n + 1):
        t = T * i / n
        r = r0 * (1 - shrink * t / T)
        pts.append((C[0] - side[0] * r * math.cos(t) + d[0] * r * math.sin(t),
                    C[1] - side[1] * r * math.cos(t) + d[1] * r * math.sin(t)))
    return pts

def taper(pts, widths):
    """Filled outline of a stroke whose width varies along the points."""
    L, R = [], []
    for i, p in enumerate(pts):
        a = pts[max(0, i - 1)]; b = pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        w = widths(i / (len(pts) - 1)) / 2
        L.append((p[0] + nx * w, p[1] + ny * w)); R.append((p[0] - nx * w, p[1] - ny * w))
    poly = L + list(reversed(R))
    return "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in poly) + "Z"

def swell(w0, wm, w1):
    """Width profile: thin at both ends, full in the middle (like a burin cut)."""
    def f(u):
        if u < 0.5: return w0 + (wm - w0) * math.sin(u * math.pi)
        return w1 + (wm - w1) * math.sin(u * math.pi)
    return f

shapes, dots, hair = [], [], []

def band(a0, a1, curl0, curl1, r0, r1, amp=2.2, wm=2.2):
    n = 50
    body = []
    for i in range(n + 1):
        u = i / n
        a = a0 + (a1 - a0) * u
        P, t, nv = ell(a, OFF + amp * math.sin(u * math.pi))
        body.append(P)
    P0, t0, n0 = ell(a0, OFF); P1, t1, n1 = ell(a1, OFF)
    s0 = n0 if curl0 == "out" else (-n0[0], -n0[1])
    s1 = n1 if curl1 == "out" else (-n1[0], -n1[1])
    c0 = spiral(P0, (-t0[0], -t0[1]), s0, r0)
    c1 = spiral(P1, t1, s1, r1)
    pts = list(reversed(c0)) + body + c1
    k0, k1 = len(c0), len(c0) + len(body)
    N = len(pts) - 1
    def w(u):
        i = u * N
        if i < k0: return 0.35 + (wm * 0.75 - 0.35) * (i / k0) ** 0.8
        if i > k1: return 0.35 + (wm * 0.75 - 0.35) * ((N - i) / (N - k1)) ** 0.8
        v = (i - k0) / (k1 - k0)
        return wm * 0.75 + wm * 0.25 * math.sin(v * math.pi)
    shapes.append(taper(pts, w))
    dots.append((c0[-1], 1.05)); dots.append((c1[-1], 1.05))
    # engraved companion hairline just inside the band
    inner = [ell(a0 + (a1 - a0) * i / n, OFF - 2.2 + amp * 0.6 * math.sin(i / n * math.pi))[0] for i in range(4, n - 3)]
    hair.append("M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in inner))

def scroll(P, d, side, r0, turns=1.5, wmax=1.3, lead=None):
    pts = ([P] if lead is None else lead + [P]) + spiral(P, d, side, r0, turns)
    shapes.append(taper(pts, swell(0.3, wmax, 0.35)))
    dots.append((pts[-1], 0.85))

deg = math.radians
band(deg(-84), deg(-61), "in", "out", r0=4.6, r1=4.0)
band(deg(-53), deg(-14), "out", "out", r0=4.0, r1=6.6, amp=2.8, wm=2.4)

top = -(RY + OFF)
# finial: a slender pointed leaf-shape of metal, with a ball above
shapes.append(f"M0 {top-1:.2f} C -3.6 {top-6:.2f} -2.8 {top-13:.2f} 0 {top-19:.2f} C 2.8 {top-13:.2f} 3.6 {top-6:.2f} 0 {top-1:.2f}Z")
dots.append(((0, top - 22.5), 1.45))
# crest volutes: rise from the base and roll outward and down
scroll((1.2, top - 3.5), (0.55, -0.83), (0.83, 0.55), 4.2, turns=1.55, wmax=1.5)
# crest wings: sweep out above the band and roll down, like the shoulders of a shell cartouche
wing = []
for i in range(0, 24):
    u = i / 23
    wing.append((2.0 + 15.5 * u, top - 6.5 - 5.5 * math.sin(u * math.pi * 0.85)))
scroll(wing[-1], (0.82, 0.57), (-0.57, 0.82), 3.6, turns=1.6, wmax=1.6, lead=wing[:-1])
# a counter-scroll lying along the band under the crest
scroll((3.5, top + 2.6), (1, 0.08), (0.08, -1), 2.6, turns=1.4, wmax=0.9)

# side: drop and bead between the mirrored side volutes, plus an inner counter-curl
sx = RX + OFF
shapes.append(f"M{sx+2:.2f} 0 C {sx+4.5:.2f} -2.8 {sx+8.5:.2f} -2.8 {sx+11:.2f} 0 C {sx+8.5:.2f} 2.8 {sx+4.5:.2f} 2.8 {sx+2:.2f} 0Z")
dots.append(((sx + 14, 0), 1.2))
P, t, nv = ell(deg(-9), OFF - 0.5)
scroll(P, (0, 1), (-1, 0), 3.0, turns=1.45, wmax=1.0)

# knot at -57deg: beads hanging inward
P, t, nv = ell(deg(-57), OFF)
for k, r in enumerate((1.35, 1.05, 0.75)):
    dots.append(((P[0] - nv[0] * (3.6 + k * 3.1), P[1] - nv[1] * (3.6 + k * 3.1)), r))
# small drop pointing outward, echoing the side drops
bx, by = P[0] + nv[0] * 3.5, P[1] + nv[1] * 3.5
tx, ty = nv[0] * 6.5, nv[1] * 6.5
px, py = -nv[1] * 2.0, nv[0] * 2.0
shapes.append(f"M{bx:.2f} {by:.2f} C {bx+tx*0.35+px:.2f} {by+ty*0.35+py:.2f} {bx+tx*0.75+px*0.8:.2f} {by+ty*0.75+py*0.8:.2f} {bx+tx:.2f} {by+ty:.2f} C {bx+tx*0.75-px*0.8:.2f} {by+ty*0.75-py*0.8:.2f} {bx+tx*0.35-px:.2f} {by+ty*0.35-py:.2f} {bx:.2f} {by:.2f}Z")

def group():
    out = [f'<path d="{d}" stroke="none"/>' for d in shapes]
    out += [f'<path d="{d}" fill="none" stroke-width="0.45"/>' for d in hair]
    out += [f'<circle cx="{p[0]:.2f}" cy="{p[1]:.2f}" r="{r}" stroke="none"/>' for p, r in dots]
    return "\n".join(out)

q = group()
html = f"""<!doctype html><html><body style="margin:0;background:#fff">
<svg viewBox="-110 -135 220 270" width="660" height="810" style="display:block">
<g stroke="#2a1b1b" fill="#2a1b1b">
<ellipse cx="0" cy="0" rx="{RX}" ry="{RY}" fill="none" stroke-width="0.5"/>
<ellipse cx="0" cy="0" rx="{RX-2.2}" ry="{RY-2.2}" fill="none" stroke-width="0.3"/>
<g id="q">{q}</g>
<use href="#q" transform="scale(-1 1)"/><use href="#q" transform="scale(1 -1)"/><use href="#q" transform="scale(-1 -1)"/>
</g></svg></body></html>"""
open(sys.argv[1], "w").write(html)
open(sys.argv[2], "w").write(q)

# ---- corner ornament for the page frames (top-left corner, origin at the corner) ----
shapes_c, dots_c = [], []
def cscroll(pts_lead, d, side, r0, turns, wmax):
    P = pts_lead[-1]
    pts = pts_lead + spiral(P, d, side, r0, turns)
    shapes_c.append(taper(pts, swell(0.3, wmax, 0.35)))
    dots_c.append((pts[-1], 0.8))
# along the top edge: a stroke leaving the corner and rolling down into a volute
lead = [(3.0 + 10 * i / 12, 0.0 + 0.6 * math.sin(i / 12 * math.pi)) for i in range(13)]
cscroll(lead, (1, 0.2), (0.2, 1), 3.0, 1.55, 1.25)
# the same down the left edge (mirror about the diagonal)
lead2 = [(y, x) for x, y in lead]
cscroll(lead2, (0.2, 1), (1, 0.2), 3.0, 1.55, 1.25)
dots_c.append(((2.2, 2.2), 1.25))
# small inward drop on the diagonal
shapes_c.append("M4.2 4.2 C 6.4 5.0 8.4 6.6 9.6 9.6 C 6.6 8.4 5.0 6.4 4.2 4.2Z")

import json
def frag(sh, dt, hr=()):
    return {"shapes": sh, "hair": list(hr), "dots": [[round(p[0], 2), round(p[1], 2), r] for p, r in dt]}
data = {"cartouche": frag(shapes, dots, hair), "corner": frag(shapes_c, dots_c), "rx": RX, "ry": RY}
open(sys.argv[3], "w").write(
    "/* Generated by scripts/ornaments.py. Do not edit by hand. */\n"
    "/** One quadrant (top-right) of the oval scroll cartouche, and one page corner (top-left). */\n"
    f"export const ORN = {json.dumps(data)} as const;\n")

# ---- standalone SVG files for CSS use (corners on cards, divider under titles) ----
from pathlib import Path
OUT = Path(__file__).resolve().parents[1] / "public/images/elegant/ornaments"
OUT.mkdir(parents=True, exist_ok=True)
GOLD = "#A88748"

def svg_doc(view, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" fill="{GOLD}" stroke="{GOLD}">{body}</svg>'

def corner_body():
    b = "".join(f'<path d="{d}" stroke="none"/>' for d in shapes_c)
    b += "".join(f'<circle cx="{p[0]:.2f}" cy="{p[1]:.2f}" r="{r}" stroke="none"/>' for p, r in dots_c)
    return b

cb = corner_body()
for name, t in (("tl", ""), ("tr", "translate(20 0) scale(-1 1)"), ("bl", "translate(0 20) scale(1 -1)"), ("br", "translate(20 20) scale(-1 -1)")):
    (OUT / f"corner-{name}.svg").write_text(svg_doc("0 0 20 20", f'<g transform="{t}">{cb}</g>' if t else cb))

# divider: tapering rules from a central diamond, with a pair of volutes either side (mirrored)
shapes_d, dots_d = [], []
half = []
line = [(7.5 + 52 * i / 40, 0.0) for i in range(41)]
shapes_d.append(taper(line, lambda u: 1.1 * (1 - u) ** 0.7 + 0.15))
dots_d.append(((62.5, 0), 0.9))
# volute rising and rolling back toward the centre, and its partner below
for sgn in (1, -1):
    lead = [(8.5 + 9 * i / 10, -sgn * (0.6 + 2.2 * math.sin(i / 10 * math.pi * 0.6))) for i in range(11)]
    P = lead[-1]
    pts = lead + spiral(P, (0.9, -sgn * 0.42), (-0.42 * 1, -sgn * 0.9), 2.6, turns=1.55)
    shapes_d.append(taper(pts, swell(0.3, 1.05, 0.3)))
    dots_d.append((pts[-1], 0.75))
body = ""
for t in ("", "scale(-1 1)"):
    g = "".join(f'<path d="{d}" stroke="none"/>' for d in shapes_d) + "".join(f'<circle cx="{p[0]:.2f}" cy="{p[1]:.2f}" r="{r}" stroke="none"/>' for p, r in dots_d)
    body += f'<g transform="{t}">{g}</g>' if t else g
body += '<path d="M0 -4.6 L3.4 0 L0 4.6 L-3.4 0Z" stroke="none"/>'
(OUT / "divider.svg").write_text(svg_doc("-66 -8 132 16", body))
print("wrote", sorted(p.name for p in OUT.iterdir()))
