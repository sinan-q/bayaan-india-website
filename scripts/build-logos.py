"""Traces single-colour client logos for the home page strip from the raw portfolio PDFs.

Usage: PORTFOLIO_DIR=/path/to/Portfolio python3 scripts/build-logos.py [slug ...]
Needs: pip install pymupdf potracer pillow numpy. Output: src/assets/logos/<slug>.svg (fill: currentColor)

Each logo is one or more boxes on a PDF page, as fractions (left, top, right, bottom) of the page, with an
optional vertical shift. Boxes leave out taglines that are unreadable at strip size.
`ink` traces only that colour, for logos on a busy background; otherwise everything unlike the background is traced.
`specks` drops shapes smaller than that many pixels (the tiny line under the Qucurry logo).
Afterwards shrink the files with: npx svgo -f src/assets/logos
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import potrace
import pymupdf
from PIL import Image

SRC = os.path.join(os.environ.get("PORTFOLIO_DIR", "../Portfolio"), "Designs")
OUT = "src/assets/logos"
BI, PK = "Brand Identity Designs", "Package Designs"
SIZE = 2400  # traced width in pixels

LOGOS = {
    "abdulrahman-al-mutawa": dict(pdf=f"{BI}/Abdulrahman Almutawa_Brand.pdf", page=2, boxes=[(0.31, 0.395, 0.57, 0.508, 0.045), (0.58, 0.39, 0.69, 0.61)]),
    "astra": dict(pdf=f"{BI}/Astra_Brand.pdf", page=1, boxes=[(0.17, 0.34, 0.82, 0.62)]),
    "avp-ayush": dict(pdf=f"{BI}/Ayush_Brand.pdf", page=2, boxes=[(0.39, 0.29, 0.61, 0.69)]),
    "helora-coteria": dict(pdf=f"{BI}/HelloraCoteria_Brand.pdf", page=1, boxes=[(0.50, 0.3930, 0.84, 0.4000)]),
    "kims-academy": dict(pdf=f"{BI}/KIMS_Brand.pdf", page=3, boxes=[(0.64, 0.16, 0.89, 0.32)]),
    "luxeline": dict(pdf=f"{BI}/Luxeline_Brand.pdf", page=1, boxes=[(0.29, 0.263, 0.71, 0.309)]),
    "mouzy-avil-milk": dict(pdf=f"{BI}/Mouzy_Pattern.pdf", page=1, boxes=[(0.09, 0.10, 0.27, 0.352)]),
    "qucurry": dict(pdf=f"{PK}/Dielines/chicken_dieline.pdf", page=1, boxes=[(0.325, 0.205, 0.475, 0.325)], specks=5000),
    "salty-fresh": dict(pdf=f"{PK}/Salty Fresh Products.pdf", page=1, boxes=[(0.10, 0.13, 0.30, 0.35)]),
    "sapota": dict(pdf=f"{BI}/Sapota_Brand.pdf", page=3, boxes=[(0.33, 0.735, 0.67, 0.853)]),
    "snoozy": dict(pdf=f"{BI}/Snoozy_Brand.pdf", page=5, boxes=[(0.10, 0.18, 0.40, 0.30)]),
    "tegfly": dict(pdf=f"{BI}/Tegfly_Brand.pdf", page=4, boxes=[(0.18, 0.37, 0.45, 0.51)]),
    "togito": dict(pdf=f"{BI}/Togito_Brand.pdf", page=1, boxes=[(0.35, 0.18, 0.65, 0.34)], ink=(202, 232, 14)),
}


def mask_for(page, boxes, ink):
    w, h = page.rect.width, page.rect.height
    left, right = min(b[0] for b in boxes), max(b[2] for b in boxes)
    top, bottom = min(b[1] for b in boxes), max(b[3] for b in boxes)
    zoom = SIZE / ((right - left) * w)
    canvas = np.zeros((round((bottom - top) * h * zoom) + 4, SIZE + 4), bool)
    for l, t, r, b, *shift in boxes:
        clip = pymupdf.Rect(l * w, t * h, r * w, b * h)
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip, alpha=False)
        px = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.stride)[:, : pix.width * 3].reshape(pix.height, pix.width, 3).astype(float)
        edge = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])
        bg = np.median(edge, axis=0)
        away = np.linalg.norm(px - bg, axis=2)
        if ink:
            part = np.linalg.norm(px - np.array(ink), axis=2) < away
        else:
            part = away > np.percentile(away, 99) * 0.45
        y, x = round((t - top + (shift[0] if shift else 0)) * h * zoom), round((l - left) * w * zoom)
        part = part[: canvas.shape[0] - y, : canvas.shape[1] - x]
        canvas[y : y + part.shape[0], x : x + part.shape[1]] |= part
    ys, xs = np.where(canvas)
    return canvas[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]


def build(slug):
    spec = LOGOS[slug]
    page = pymupdf.open(os.path.join(SRC, spec["pdf"]))[spec["page"] - 1]
    mask = mask_for(page, spec["boxes"], spec.get("ink"))
    k = 1000 / mask.shape[1]
    f = lambda p: f"{p.x * k:.1f} {p.y * k:.1f}"
    d = ""
    for curve in potrace.Bitmap(Image.fromarray(~mask)).trace(turdsize=spec.get("specks", 60), opttolerance=0.4):
        d += f"M{f(curve.start_point)}"
        for s in curve.segments:
            d += f"L{f(s.c)}L{f(s.end_point)}" if s.is_corner else f"C{f(s.c1)} {f(s.c2)} {f(s.end_point)}"
        d += "Z"
    height = round(mask.shape[0] * k, 1)
    with open(f"{OUT}/{slug}.svg", "w") as out:
        out.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 {height}" fill="currentColor"><path fill-rule="evenodd" d="{d}"/></svg>\n')
    return f"{slug}: 1000 x {height}, {len(d) // 1024} KB, ink {mask.mean():.0%}"


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        for line in pool.map(build, sys.argv[1:] or LOGOS):
            print(line)
