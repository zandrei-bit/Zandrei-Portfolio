"""Generate compressed WebP copies of the portfolio images.

Run from the project root:  python scripts/optimize_images.py
Originals are left untouched; output goes to assets/images/optimized/.
Each image gets a small "-sm" version for cards and a larger "-lg" version
for the lightbox / project viewer.
"""
from pathlib import Path
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "images"
OUT = SRC / "optimized"

IMAGES = {
    # projects
    "p-about-me": "new-cars-model/Screenshot 2024-03-09 201256.png",
    "p-jsp": "new-cars-model/Screenshot (33).png",
    "p-calculator": "new-cars-model/448629570_343980892054188_7676073872377173696_n.jpg",
    "p-lab-system": "new-cars-model/Screenshot (62).png",
    "p-rental": "new-cars-model/rental-house-system.png",
    "p-root-finder": "new-cars-model/root-finder-1.png",
    "p-fire-alarm": "a1a2639e-204f-4ce1-b650-8be32acf6973.jpg",
    "p-library": "679737b2-bbf3-4c05-97fe-a50605116ca5.jpg",
    "p-carpark": "530e3591-f774-4305-86f3-e8ea9fc87d55.jpg",
    "p-segment": "3fb927e9-5a78-45cc-8799-ab381cc00f04.jpg",
    "p-scheduler": "Screenshot 2026-03-05 191941.png",
    # certificates (newest first within each category)
    "c-recognition-compesa-creative-team": "DUNQUEs.png",
    "c-appreciation-ai-workflows": "certificates/appreciation-ai-workflows-speaker.jpg",
    "c-appreciation-game-dev-speaker": "Screenshot 2026-03-05 163554.png",
    "c-appreciation-psite-2025": "img20250503_11313454.png",
    "c-appreciation-ubdays-2024": "e3b40384-97c5-4e03-b9df-de0c554b55f3.jpg",
    "c-completion-matlab-onramp": "Screenshot 2025-05-03 132503.png",
    "c-participation-metawatt": "certificates/participation-metawatt.jpg",
    "c-participation-ict-congress-2025": "certificates/participation-ict-congress-2025.jpg",
    "c-participation-project-management": "Screenshot 2025-05-08 202649.png",
    "c-participation-pcb-design": "DUNQUEss.png",
    "c-participation-programmathon": "certificates/participation-programmathon.jpg",
    "c-participation-charter-day": "certificates/participation-charter-day.jpg",
    "c-participation-avr-assembly": "Dunque (1).png",
    "c-participation-software-dev": "certificates/participation-software-dev-skillset.jpg",
    "c-participation-ict-congress-2024": "zandrei.png",
    "c-participation-cryptalk": "cb9b4945d92af8e486d07d852202999f-91.png",
    "c-participation-portfolio-workshop": "DUNQUE.png",
}

SIZES = {"sm": (720, 76), "lg": (1800, 82)}


def save(img: Image.Image, dest: Path, width: int, quality: int) -> None:
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(dest, "WEBP", quality=quality, method=6)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    before = after = 0
    for name, rel in IMAGES.items():
        src = SRC / rel
        if not src.exists():
            print(f"missing: {rel}")
            continue
        before += src.stat().st_size
        img = ImageOps.exif_transpose(Image.open(src))
        img = img.convert("RGBA" if img.mode in ("RGBA", "LA", "P") else "RGB")
        for suffix, (width, quality) in SIZES.items():
            dest = OUT / f"{name}-{suffix}.webp"
            save(img, dest, width, quality)
            if suffix == "sm":
                after += dest.stat().st_size
    # profile photo: small square avatar + hero portrait
    profile = ImageOps.exif_transpose(Image.open(SRC / "profile.png")).convert("RGB")
    side = min(profile.size)
    profile = ImageOps.fit(profile, (side, side), Image.LANCZOS)
    profile.resize((480, 480), Image.LANCZOS).save(OUT / "profile.webp", "WEBP", quality=82, method=6)
    print(f"card images: {before / 1e6:.1f} MB originals -> {after / 1e6:.2f} MB webp")


def video_posters() -> None:
    """Grab a frame from each demo video as a WebP poster (needs opencv-python)."""
    try:
        import cv2
    except ImportError:
        print("opencv-python not installed; skipping video posters")
        return
    videos = {
        "v-sumobot": "Sumobot ⧸ Hockeybot - Explained.mp4",
        "v-python-root": "Python Root Finder.mp4",
        "v-matlab-root": "Matlab Root Finder.mp4",
    }
    for name, file in videos.items():
        cap = cv2.VideoCapture(str(ROOT / "assets" / "videos" / file))
        frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, frames // 5))
        ok, frame = cap.read()
        cap.release()
        if not ok:
            print(f"could not read {file}")
            continue
        img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        img = ImageOps.fit(img, (960, 540), Image.LANCZOS)
        img.save(OUT / f"{name}.webp", "WEBP", quality=78, method=6)


if __name__ == "__main__":
    main()
    video_posters()
