"""Leather texture for the heirloom passport cover."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/images/elegant/entry"
rng = np.random.default_rng(7)


def noise(w, h, cells):
    acc = np.zeros((h, w), np.float32)
    for i, c in enumerate(cells):
        n = Image.fromarray((rng.random((max(2, h // c), max(2, w // c))) * 255).astype(np.uint8))
        acc += np.asarray(n.resize((w, h), Image.BICUBIC), np.float32) / 255 / (i + 1)
    acc -= acc.min(); return acc / acc.max()


def leather(w=900, h=1125):
    # pebbled grain: cellular-ish bumps from blurred dots, plus slow mottling
    dots = np.zeros((h, w), np.float32)
    ys, xs = rng.integers(0, h, 26000), rng.integers(0, w, 26000)
    dots[ys, xs] = 1
    bumps = np.asarray(Image.fromarray((dots * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)), np.float32)
    bumps /= bumps.max() + 1e-6
    # light from top-left: derivative gives the emboss
    shade = np.roll(bumps, 1, 0) - bumps + np.roll(bumps, 1, 1) - bumps
    mott = noise(w, h, (180, 60, 20))
    base = np.array([92, 26, 38], np.float32)            # oxblood leather
    col = base[None, None] * (0.82 + 0.3 * mott[..., None]) + shade[..., None] * 60
    # worn, slightly lighter centre and darker edges
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
    col *= (1.08 - 0.28 * np.clip(r - 0.4, 0, 1))[..., None]
    Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).save(OUT / "leather.webp", quality=82)


leather()
print("ok")
