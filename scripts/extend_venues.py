"""Extend the venue watercolours into full-screen scenes for the map dive.

Each painting is placed where the camera lands (right of the details on desktop, top on mobile).
The canvas around it is filled with a mirrored continuation of the painting that softens, pales
and finally bleeds into white paper with a ragged wash edge. The site multiplies the result onto
the parchment, so the white becomes the page.

    python scripts/extend_venues.py

Writes public/images/elegant/venues/<name>-wide.webp (2560x1440), <name>-tall.webp (1200x2000)
and public/images/elegant/map/bloom.png (the reveal mask).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
VENUES = ROOT / "public/images/elegant/venues"
MAP = ROOT / "public/images/elegant/map"
rng = np.random.default_rng(7)


def noise(w, h, cell, seed):
    r = np.random.default_rng(seed)
    small = r.random((max(2, h // cell + 2), max(2, w // cell + 2))).astype(np.float32)
    img = Image.fromarray((small * 255).astype(np.uint8)).resize((w + cell, h + cell), Image.BICUBIC)
    return np.asarray(img, dtype=np.float32)[:h, :w] / 255.0


def fractal(w, h, seed, cells=(260, 120, 50, 18), amps=(0.5, 0.28, 0.15, 0.07)):
    return sum(a * noise(w, h, c, seed + i) for i, (c, a) in enumerate(zip(cells, amps))) / sum(amps)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def trim(paint, inset=0.045):
    """Cut away the painting's own ragged white paper border, keeping only the painted area."""
    w, h = paint.size
    dx, dy = round(w * inset), round(h * inset)
    return paint.crop((dx, dy, w - dx, h - dy))


def scene(paint, W, H, cx, cy, fit, seed):
    """Paint `paint` centred at (cx, cy) (fractions), scaled by height ('h') or width ('w')."""
    paint = trim(paint)
    pw, ph = paint.size
    s = H / ph if fit == "h" else W / pw
    pw2, ph2 = round(pw * s), round(ph * s)
    art = np.asarray(paint.convert("RGB").resize((pw2, ph2), Image.LANCZOS), dtype=np.float32)
    x0, y0 = round(cx * W - pw2 / 2), round(cy * H - ph2 / 2)

    # Two layers: the painting itself (sharp) and a soft wash of its colours stretched to the canvas edge.
    padL, padT = max(0, x0), max(0, y0)
    padR, padB = max(0, W - (x0 + pw2)), max(0, H - (y0 + ph2))
    def spread_out(img):
        big = np.pad(img, ((padT, padB), (padL, padR), (0, 0)), mode="edge")
        return big[max(0, -y0): max(0, -y0) + H, max(0, -x0): max(0, -x0) + W]
    soft_src = np.asarray(Image.fromarray(art.astype(np.uint8)).filter(ImageFilter.GaussianBlur(34)), dtype=np.float32)
    wash = np.asarray(Image.fromarray(spread_out(soft_src).astype(np.uint8)).filter(ImageFilter.GaussianBlur(70)), dtype=np.float32)
    sharp = spread_out(art)

    # Signed distance to the painting's edge: negative inside, positive outside.
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = np.maximum(np.maximum(x0 - xs, xs - (x0 + pw2 - 1)), 0)
    dy = np.maximum(np.maximum(y0 - ys, ys - (y0 + ph2 - 1)), 0)
    d = np.hypot(dx, dy)
    inner = np.minimum(np.minimum(xs - x0, x0 + pw2 - 1 - xs), np.minimum(ys - y0, y0 + ph2 - 1 - ys))
    # only sides that meet the canvas edge exactly need no feathering; elsewhere melt the last ~140px
    ds = np.where(d > 0, d, -inner)
    rag = fractal(W, H, seed)
    t = smoothstep(-150, 30, ds + (rag - 0.5) * 120)[..., None]
    out = sharp * (1 - t) + wash * t

    # Mottled like a wash, paler and a little greyer as it spreads.
    mott = fractal(W, H, seed + 9, cells=(90, 40, 16, 6))
    k = smoothstep(-40, 600, ds)[..., None]
    out = out * (1 - 0.10 * (mott[..., None] - 0.5) * k * 2)
    lum = out.mean(axis=2, keepdims=True)
    out = out * (1 - 0.30 * k) + lum * (0.30 * k)

    # How far this pixel's side may spread before the paper takes over.
    spread = np.where(dx >= dy, np.where(xs < x0, max(padL, 160), max(padR, 160)), np.where(ys < y0, max(padT, 160), max(padB, 160)))
    gran = noise(W, H, 3, seed + 50)
    f = d / spread + (rag - 0.5) * 0.42
    alpha = (1 - smoothstep(0.0, 0.9, f)) * (1 - 0.45 * smoothstep(0, 0.45, d / spread))

    # A ragged margin at the canvas border too, so the scene never ends in a straight line.
    edge = np.minimum(np.minimum(xs, W - 1 - xs), np.minimum(ys, H - 1 - ys))
    alpha = alpha * smoothstep(0, 1, (edge + (rag - 0.5) * 90) / 70)

    # Wet edge: a slightly darker rim where the wash dries, and paper granulation in the thin parts.
    rim = np.exp(-((alpha - 0.18) ** 2) / 0.006) * 0.10
    alpha = np.clip(alpha + (gran - 0.5) * 0.10 * (alpha * (1 - alpha)) * 4, 0, 1)
    col = out * (1 - rim[..., None])

    paper = np.full_like(col, 255.0)
    res = paper * (1 - alpha[..., None]) + col * alpha[..., None]
    return Image.fromarray(np.clip(res, 0, 255).astype(np.uint8))


def bloom(size=1024, seed=99):
    ys, xs = np.mgrid[0:size, 0:size].astype(np.float32)
    c = (size - 1) / 2
    r = np.hypot(xs - c, ys - c) / c
    ang = np.arctan2(ys - c, xs - c)
    lobes = 0.06 * np.sin(ang * 5 + 1.3) + 0.04 * np.sin(ang * 9 + 0.4) + 0.03 * np.sin(ang * 14 + 2.2)
    n = fractal(size, size, seed, cells=(180, 70, 24, 8))
    f = r + lobes + (n - 0.5) * 0.30
    a = 1 - smoothstep(0.58, 0.97, f)
    a = np.clip(a + (noise(size, size, 3, seed + 3) - 0.5) * 0.12 * a * (1 - a) * 4, 0, 1)
    rgba = np.zeros((size, size, 4), np.uint8)
    rgba[..., :3] = 255
    rgba[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


if __name__ == "__main__":
    for i, name in enumerate(["savina", "citadela", "tivat"]):
        paint = Image.open(VENUES / f"{name}.webp")
        scene(paint, 2560, 1440, 0.64, 0.5, "h", 10 + i).save(VENUES / f"{name}-wide.webp", quality=84, method=6)
        scene(paint, 1200, 2000, 0.5, 0.33, "w", 20 + i).save(VENUES / f"{name}-tall.webp", quality=84, method=6)
        print("wrote", name)
    bloom().save(MAP / "bloom.png", optimize=True)
    print("wrote bloom")
