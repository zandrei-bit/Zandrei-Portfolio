"""Make 480px-wide certificate thumbnails (c-*-xs.webp) from the 720px ones.

The certificate grid shows cards around 170-260px wide, so the browser picks
this file through srcset and only fetches the 720px version where it is needed.
"""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "assets" / "images" / "optimized"

for src in sorted(OUT.glob("c-*-sm.webp")):
    img = Image.open(src).convert("RGB")
    w, h = img.size
    small = img.resize((480, round(h * 480 / w)), Image.LANCZOS)
    dst = src.with_name(src.name.replace("-sm.webp", "-xs.webp"))
    small.save(dst, "WEBP", quality=80, method=6)
    print(f"{dst.name}: {src.stat().st_size // 1024} KB -> {dst.stat().st_size // 1024} KB")
