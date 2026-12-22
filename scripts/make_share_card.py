"""Build the 1200x630 image shown when the portfolio link is shared."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/images/optimized"
W, H = 1200, 630


def font(size, bold=False):
    names = ("segoeuib.ttf", "DejaVuSans-Bold.ttf") if bold else ("segoeui.ttf", "DejaVuSans.ttf")
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default(size)


card = Image.new("RGB", (W, H), "#09090f")
glow = Image.new("RGB", (W, H), "#09090f")
g = ImageDraw.Draw(glow)
g.ellipse((760, -80, 1300, 460), fill="#352c86")
g.ellipse((640, 380, 1080, 800), fill="#0d4a57")
card.paste(glow.filter(ImageFilter.GaussianBlur(120)))
d = ImageDraw.Draw(card)

# Portrait in a ring
size, x, y = 360, 770, 135
mask = Image.new("L", (size * 4, size * 4))
ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
photo = Image.open(OUT / "profile.webp").convert("RGB").resize((size, size), Image.LANCZOS)
ring = 8
ring_mask = mask.resize((size + ring * 2,) * 2, Image.LANCZOS)
card.paste(Image.new("RGB", ring_mask.size, "#7c6cff"), (x - ring, y - ring), ring_mask)
card.paste(photo, (x, y), mask.resize((size, size), Image.LANCZOS))

d.text((80, 160), "Zandrei Dunque", font=font(74, True), fill="#ececf3")
d.text((82, 268), "4th-year Computer Engineering", font=font(38), fill="#22d3ee")
d.text((82, 316), "student · Bohol, PH", font=font(38), fill="#22d3ee")
d.text((82, 408), "Embedded systems · Web · Software", font=font(30), fill="#b4b6c8")
card.save(OUT / "share-card.jpg", quality=88, optimize=True, progressive=True)
