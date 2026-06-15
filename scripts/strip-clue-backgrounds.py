from PIL import Image
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "assets" / "images"
FILES = [
    ROOT / "quiz/1966/host-nation-clue.png",
    ROOT / "quiz/1966/wc-final-venue-clue.png",
    ROOT / "quiz/1966/manager-clue.png",
    ROOT / "world-cup.png",
]


def remove_near_color_bg(path: Path, tolerance: int = 42) -> None:
    img = Image.open(path).convert("RGBA")
    w, h = img.size
    bg = img.getpixel((0, 0))[:3]
    pixels = img.load()
    for y in range(h):
        for x in range(w):
            r, g, b, _a = pixels[x, y]
            if (
                abs(r - bg[0]) <= tolerance
                and abs(g - bg[1]) <= tolerance
                and abs(b - bg[2]) <= tolerance
            ):
                pixels[x, y] = (r, g, b, 0)
    img.save(path)
    print(f"processed {path.name} bg={bg}")


if __name__ == "__main__":
    for file in FILES:
        remove_near_color_bg(file)
