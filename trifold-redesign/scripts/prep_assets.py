"""Clean the exported Canva artwork for the tri-fold print build.

Reads trifold-redesign/assets/raw/*.png, writes transparent cut-outs to
trifold-redesign/assets/. Originals are never modified.
"""
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(sys.argv[1])
RAW = ROOT / "assets" / "raw"
OUT = ROOT / "assets"


def load(name):
    img = cv2.imread(str(RAW / f"{name}.png"), cv2.IMREAD_UNCHANGED)
    if img.shape[2] == 3:
        img = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA)
    return img


def save(name, img):
    ys, xs = np.where(img[:, :, 3] > 8)
    pad = 6
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, img.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, img.shape[1])
    cv2.imwrite(str(OUT / f"{name}.png"), img[y0:y1, x0:x1])
    print(f"{name}: {x1 - x0}x{y1 - y0}")


def cut_background(img, tol=26):
    """Remove the flat background that touches the image edge (flood fill),
    so cream areas inside the outlines (dhoti, topor) are kept."""
    bgr = img[:, :, :3].astype(np.int16)
    h, w = bgr.shape[:2]
    corners = np.array([bgr[2, 2], bgr[2, w - 3], bgr[h - 3, 2], bgr[h - 3, w - 3]])
    bg = np.median(corners, axis=0)
    near = (np.abs(bgr - bg).max(axis=2) < tol).astype(np.uint8)
    # Keep only the near-background region connected to the border.
    n, labels = cv2.connectedComponents(near, connectivity=4)
    edge_labels = set(np.unique(np.concatenate(
        [labels[0], labels[-1], labels[:, 0], labels[:, -1]])))
    edge_labels.discard(0)
    mask = np.isin(labels, list(edge_labels)).astype(np.uint8) * 255
    # Soft 1–2 px edge so the cut-out blends into the paper.
    mask = cv2.GaussianBlur(mask, (3, 3), 0)
    out = img.copy()
    out[:, :, 3] = np.minimum(img[:, :, 3], 255 - mask)
    return out


def line_art(img, color_bgr, inset=0.0):
    """Turn dark line work on a light textured ground into solid-colour art
    with alpha taken from darkness."""
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img[:, :, :3], cv2.COLOR_BGR2GRAY).astype(np.float32)
    paper = np.percentile(gray, 70)
    ink = np.percentile(gray, 2)
    alpha = np.clip((paper - 34 - gray) / max(paper - 34 - ink, 1), 0, 1)
    alpha = (alpha ** 0.8 * 255).astype(np.uint8)
    # Drop paper-grain specks: keep only connected ink of a meaningful size.
    n, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 40).astype(np.uint8), connectivity=8)
    keep = np.zeros(n, bool)
    keep[1:] = stats[1:, cv2.CC_STAT_AREA] >= 60
    alpha[~keep[labels]] = 0
    if inset:
        m = np.zeros_like(alpha)
        y, x = int(h * inset), int(w * inset)
        m[y:h - y, x:w - x] = 255
        alpha = np.minimum(alpha, m)
    out = np.zeros((h, w, 4), np.uint8)
    out[:, :, :3] = color_bgr
    out[:, :, 3] = alpha
    return out


MAROON = (45, 31, 128)  # #801F2D in BGR

for name in ["bride", "groom", "couple", "alpana", "toran", "border"]:
    save(name, cut_background(load(name)))

icons = cut_background(load("icons"))
half = icons.shape[1] // 2
save("topor", icons[:, :half])
save("mukut", icons[:, half:])

# Shankha emblem from the existing card: keep the emblem, drop its outer
# rectangular frame (the page border is drawn separately).
save("shankha", line_art(load("shankha"), MAROON, inset=0.07))

# Existing chibi couple sits on flat orange.
save("chibi", cut_background(load("chibi"), tol=40))

# Existing walking couple is already transparent.
save("walking", load("walking"))

# Parchment: crop the darkened deckle edges, keep the even paper fibre.
p = load("parchment")
h, w = p.shape[:2]
cv2.imwrite(str(OUT / "paper.jpg"), p[int(h * .06):int(h * .94), int(w * .05):int(w * .95), :3],
            [cv2.IMWRITE_JPEG_QUALITY, 92])
print("paper.jpg ok")
