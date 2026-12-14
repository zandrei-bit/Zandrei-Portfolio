"""Render branded thumbnails for the demo videos.

Run from the project root:  python scripts/make_demo_thumbnails.py
Needs Pillow and opencv-python. Reuses the look of make_thumbnails.py.
Output: assets/images/optimized/t-demo-<name>.webp (960x540).
"""
import sys
from pathlib import Path

import cv2
from PIL import Image, ImageDraw, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_thumbnails import (MONO, OUT, PALETTES, ROOT, background, font, mark,  # noqa: E402
                             photo, place, rounded, text_block, window)

VIDEOS = ROOT / "assets" / "videos"

# name: (category, title, video, frames as (position 0-1, crop box as fractions), frame kind, label)
DEMOS = {
    "sumobot": ("hardware", "Sumobot & Hockeybot", "Sumobot ⧸ Hockeybot - Explained.mp4",
                [(0.35, (0.36, 0.0, 0.64, 1.0)), (0.8, (0.36, 0.0, 0.64, 1.0))], "photos", ""),
    "python-root": ("software", "Python Root Finder", "Python Root Finder.mp4",
                    [(0.2, (0.175, 0.0, 1.0, 0.965))], "app", "root_finder.py"),
    "matlab-root": ("software", "MATLAB Root Finder", "Matlab Root Finder.mp4",
                    [(0.65, (0.28, 0.0, 1.0, 0.965))], "app", "root_finder.m  ·  MATLAB"),
}


def grab(video, pos, box):
    cap = cv2.VideoCapture(str(VIDEOS / video))
    total = cap.get(cv2.CAP_PROP_FRAME_COUNT)
    seconds = total / cap.get(cv2.CAP_PROP_FPS)
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(total * pos))
    ok, frame = cap.read()
    cap.release()
    if not ok:
        raise RuntimeError(f"could not read {video}")
    img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    w, h = img.size
    return img.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h))), seconds


def duration_pill(canvas, x, y, size, seconds, accent):
    s = round(seconds)
    text = f"{s // 60}:{s % 60:02d}"
    f = font(MONO, int(size * 0.5))
    d = ImageDraw.Draw(canvas)
    w = size * 1.3 + d.textlength(text, font=f) + size * 0.55
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(overlay).rounded_rectangle((x, y, x + w, y + size), size / 2, fill=(0, 0, 0, 110),
                                              outline=(255, 255, 255, 40), width=2)
    canvas.alpha_composite(overlay)
    # small play triangle
    cx, cy, r = x + size * 0.62, y + size / 2, size * 0.2
    d.polygon([(cx - r * 0.7, cy - r), (cx - r * 0.7, cy + r), (cx + r, cy)], fill=accent)
    d.text((x + size * 1.15, cy), text, font=f, fill=(230, 232, 245), anchor="lm")


def render(spec, w=1920, h=1080):
    cat, title, video, frames, kind, label = spec
    a, b, _ = PALETTES[cat]
    shots = [grab(video, pos, box) for pos, box in frames]
    seconds = shots[0][1]
    canvas = background(w, h, a, b)
    ty = text_block(canvas, cat, title, w * 0.055, h * 0.12, w * 0.33, int(w * 0.042))
    duration_pill(canvas, w * 0.055, ty + w * 0.042, int(w * 0.03), seconds, b)
    mark(canvas, w * 0.055, h * 0.84, int(w * 0.027))

    if kind == "photos":
        card_w = int(w * 0.2)
        back_img, front_img = shots[0][0], shots[1][0]
        back = photo(back_img, card_w, (0.5, 0.5), ratio=1.55)
        front = photo(front_img, card_w, (0.5, 0.55), ratio=1.55)
        place(canvas, back, w * 0.47, h * 0.09, rotate=-6, blur=26)
        place(canvas, front, w * 0.68, h * 0.13, rotate=5)
    else:
        dev_w = int(w * 0.54)
        layer = window(shots[0][0], dev_w, kind, label, (0.5, 0.0), max_ratio=0.6)
        place(canvas, layer, w * 0.41, h * 0.19)
    return canvas.convert("RGB")


def main():
    for name, spec in DEMOS.items():
        render(spec).resize((960, 540), Image.LANCZOS).save(OUT / f"t-demo-{name}.webp", "WEBP", quality=82, method=6)
        print("rendered", name)


if __name__ == "__main__":
    main()
