"""Render branded project thumbnails.

Run from the project root:  python scripts/make_thumbnails.py
Each project gets a wide cover (16:10) and the featured project also gets a
square cover. Output: assets/images/optimized/t-<name>-sm.webp / -sq.webp.
The original screenshots are still used in the full-size viewer.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "images"
OUT = SRC / "optimized"
FONTS = Path("C:/Windows/Fonts")


def font(name, size):
    for candidate in name:
        p = FONTS / candidate
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default(size)


TITLE = ("Inter-SemiBold.ttf", "segoeuib.ttf")
MONO = ("CascadiaMono.ttf", "consola.ttf")
UI = ("Inter-Medium.ttf", "segoeui.ttf")

PALETTES = {
    "web": ((124, 108, 255), (34, 211, 238), "WEB APP"),
    "software": ((139, 92, 246), (236, 72, 153), "SOFTWARE"),
    "hardware": ((16, 185, 129), (245, 158, 11), "HARDWARE & IOT"),
}

# name: (category, title, source image, frame, frame label, focus)
PROJECTS = {
    "fire-alarm": ("hardware", "Fire Alarm System", "a1a2639e-204f-4ce1-b650-8be32acf6973.jpg", "photo", "", (0.5, 0.5)),
    "carpark": ("hardware", "Carpark System Online", "530e3591-f774-4305-86f3-e8ea9fc87d55.jpg", "photo", "", (0.5, 0.45)),
    "scheduler": ("software", "Multilevel Preemptive Scheduler", "Screenshot 2026-03-05 191941.png", "app", "mlq_scheduler.py", (0.5, 0.0)),
    "lab-system": ("web", "Laboratory System", "new-cars-model/Screenshot (62).png", "browser", "ub-laboratory.app/login", (0.5, 0.5)),
    "root-finder": ("software", "Python Root Finder", "new-cars-model/root-finder-1.png", "app", "root_finder.py", (0.5, 0.0)),
    "library": ("software", "Library Management System", "679737b2-bbf3-4c05-97fe-a50605116ca5.jpg", "app", "LibrarySystem.java", (0.5, 0.0)),
    "segment": ("hardware", "16 Segment Logic", "3fb927e9-5a78-45cc-8799-ab381cc00f04.jpg", "photo", "", (0.5, 0.4)),
    "calculator": ("web", "Arithmetic Calculator", "new-cars-model/448629570_343980892054188_7676073872377173696_n.jpg", "browser", "calculator.html", (0.5, 0.5)),
    "jsp": ("web", "JSP Web Application", "new-cars-model/Screenshot (33).png", "browser", "localhost:8080/app/login.jsp", (0.5, 0.3)),
    "rental": ("software", "Rental House System", "new-cars-model/rental-house-system.png", "app", "RENTAL.EXE  ·  Turbo C++", (0.5, 0.0)),
    "about-me": ("web", "About Me Page", "new-cars-model/Screenshot 2024-03-09 201256.png", "browser", "about-me.html", (0.5, 0.5)),
}
FEATURED = {"fire-alarm"}


def background(w, h, a, b):
    img = Image.new("RGB", (w, h), (10, 11, 18))
    glow = Image.new("RGB", (w, h), (0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse((-w * .35, -h * .55, w * .55, h * .55), fill=tuple(int(c * .55) for c in a))
    d.ellipse((w * .45, h * .25, w * 1.35, h * 1.45), fill=tuple(int(c * .40) for c in b))
    glow = glow.filter(ImageFilter.GaussianBlur(min(w, h) * .22))
    img = ImageChops.add(img, glow)
    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    step = 56
    for x in range(0, w, step):
        gd.line((x, 0, x, h), fill=(255, 255, 255, 10))
    for y in range(0, h, step):
        gd.line((0, y, w, y), fill=(255, 255, 255, 10))
    # fade grid toward the bottom-right
    mask = Image.linear_gradient("L").resize((w, h)).point(lambda v: 255 - v)
    img = img.convert("RGBA")
    img.paste(grid, (0, 0), Image.composite(grid, Image.new("RGBA", (w, h)), mask))
    return img


def rounded(img, radius):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, img.width - 1, img.height - 1), radius, fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask)
    return out


def shadow(size, radius, blur, alpha=170):
    pad = blur * 3
    s = Image.new("RGBA", (size[0] + pad * 2, size[1] + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(s).rounded_rectangle((pad, pad, pad + size[0], pad + size[1]), radius, fill=(0, 0, 0, alpha))
    return s.filter(ImageFilter.GaussianBlur(blur)), pad


def window(shot, width, kind, label, focus, max_ratio=0.68):
    """Screenshot inside a browser or app window frame."""
    bar = int(width * 0.055)
    content_h = min(int(width * shot.height / shot.width), int(width * max_ratio))
    content = ImageOps.fit(shot.convert("RGB"), (width, content_h), Image.LANCZOS, centering=focus)
    win = Image.new("RGBA", (width, bar + content_h), (22, 24, 36, 255))
    win.paste(content, (0, bar))
    d = ImageDraw.Draw(win)
    r = bar * 0.17
    for i, c in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
        cx = bar * 0.55 + i * bar * 0.5
        d.ellipse((cx - r, bar / 2 - r, cx + r, bar / 2 + r), fill=c)
    f = font(MONO, int(bar * 0.36))
    if kind == "browser":
        x0, x1 = bar * 2.3, width - bar * 1.2
        d.rounded_rectangle((x0, bar * 0.22, x1, bar * 0.78), bar * 0.28, fill=(34, 37, 54))
        d.text((x0 + bar * 0.45, bar / 2), "\u2022  " + label, font=f, fill=(170, 174, 200), anchor="lm")
    else:
        d.text((width / 2, bar / 2), label, font=f, fill=(170, 174, 200), anchor="mm")
    d.line((0, bar - 1, width, bar - 1), fill=(255, 255, 255, 22))
    win = rounded(win, int(width * 0.022))
    ImageDraw.Draw(win).rounded_rectangle((0, 0, win.width - 1, win.height - 1), int(width * 0.022), outline=(255, 255, 255, 40), width=2)
    return win


def photo(shot, width, focus, ratio=0.72):
    img = ImageOps.fit(shot.convert("RGB"), (width, int(width * ratio)), Image.LANCZOS, centering=focus)
    border = max(6, width // 90)
    framed = Image.new("RGBA", (img.width + border * 2, img.height + border * 2), (240, 240, 245, 255))
    framed.paste(img, (border, border))
    framed = rounded(framed, int(width * 0.03))
    return framed


def place(canvas, layer, x, y, rotate=0, blur=34):
    if rotate:
        layer = layer.rotate(rotate, resample=Image.BICUBIC, expand=True)
    sh, pad = shadow(layer.size, int(layer.width * 0.03), blur)
    canvas.paste(sh, (int(x - pad), int(y - pad + blur * 0.9)), sh)
    canvas.paste(layer, (int(x), int(y)), layer)


def wrap(draw, text, fnt, max_w):
    words, lines, line = text.split(), [], ""
    for w in words:
        test = (line + " " + w).strip()
        if draw.textlength(test, font=fnt) <= max_w or not line:
            line = test
        else:
            lines.append(line)
            line = w
    lines.append(line)
    return lines


def text_block(canvas, cat, title, x, y, max_w, title_size):
    a, b, label = PALETTES[cat]
    # translucent pieces go on an overlay so they blend instead of overwriting pixels
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    o = ImageDraw.Draw(overlay)
    f_chip = font(MONO, int(title_size * 0.30))
    chip_w = o.textlength(label, font=f_chip) + title_size * 1.05
    chip_h = title_size * 0.62
    o.rounded_rectangle((x, y, x + chip_w, y + chip_h), chip_h / 2, fill=(255, 255, 255, 18), outline=(*a, 170), width=2)
    canvas.alpha_composite(overlay)
    d = ImageDraw.Draw(canvas)
    dr = chip_h * 0.13
    d.ellipse((x + chip_h * 0.42 - dr, y + chip_h / 2 - dr, x + chip_h * 0.42 + dr, y + chip_h / 2 + dr), fill=b)
    d.text((x + chip_h * 0.75, y + chip_h / 2), label, font=f_chip, fill=(225, 228, 245), anchor="lm")
    f_title = font(TITLE, title_size)
    ty = y + chip_h + title_size * 0.55
    for line in wrap(d, title, f_title, max_w):
        d.text((x, ty), line, font=f_title, fill=(246, 246, 252))
        ty += title_size * 1.12
    # accent underline
    d.rounded_rectangle((x, ty + title_size * 0.25, x + title_size * 1.4, ty + title_size * 0.25 + 6), 3, fill=a)
    d.rounded_rectangle((x + title_size * 1.5, ty + title_size * 0.25, x + title_size * 1.9, ty + title_size * 0.25 + 6), 3, fill=b)
    # site mark, bottom-left
    return ty


def mark(canvas, x, y, size):
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((x, y, x + size, y + size), size * 0.28, fill=(124, 108, 255))
    d.text((x + size / 2, y + size / 2 + 1), "Z", font=font(TITLE, int(size * 0.55)), fill="white", anchor="mm")
    d.text((x + size * 1.35, y + size / 2), "Zandrei Dunque  ·  Portfolio", font=font(UI, int(size * 0.42)), fill=(150, 154, 178), anchor="lm")


def device(cat, shot, kind, label, focus, width):
    if kind == "photo":
        return photo(shot, width, focus)
    return window(shot, width, kind, label, focus)


def render(name, spec, w, h, square=False):
    cat, title, src, kind, label, focus = spec
    a, b, _ = PALETTES[cat]
    shot = ImageOps.exif_transpose(Image.open(SRC / src))
    canvas = background(w, h, a, b)
    if square:
        text_block(canvas, cat, title, w * 0.075, h * 0.075, w * 0.85, int(w * 0.075))
        dev_w = int(w * 0.9)
        x, y = w * 0.14, h * 0.42
    else:
        text_block(canvas, cat, title, w * 0.055, h * 0.12, w * 0.36, int(w * 0.046))
        mark(canvas, w * 0.055, h * 0.84, int(w * 0.03))
        dev_w = int(w * 0.6)
        x, y = w * 0.45, h * 0.16
    layer = device(cat, shot, kind, label, focus, dev_w)
    if kind == "photo":
        # a second, offset card behind for depth
        back = Image.new("RGBA", layer.size, tuple(int(12 + c * 0.28) for c in a) + (255,))
        back = rounded(back, int(dev_w * 0.03))
        place(canvas, back, x + dev_w * 0.06, y - h * 0.04, rotate=-5, blur=20)
        place(canvas, layer, x, y + h * 0.02, rotate=3)
    else:
        place(canvas, layer, x, y)
    return canvas.convert("RGB")


def main():
    OUT.mkdir(exist_ok=True)
    for name, spec in PROJECTS.items():
        wide = render(name, spec, 1600, 1000)
        wide.resize((800, 500), Image.LANCZOS).save(OUT / f"t-{name}-sm.webp", "WEBP", quality=82, method=6)
        if name in FEATURED:
            sq = render(name, spec, 1200, 1200, square=True)
            sq.resize((760, 760), Image.LANCZOS).save(OUT / f"t-{name}-sq.webp", "WEBP", quality=82, method=6)
        print("rendered", name)


if __name__ == "__main__":
    main()
