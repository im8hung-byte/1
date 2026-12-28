"""Stamp the cassette mark on the new photographs and place them."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/workspace")
SRC = ROOT / "artifacts/imagine_images"
PUBLIC = ROOT / "public"

FILES = {
    "c24f4660-cae1-4dfd-97f4-4986f7f0df4e.jpg": PUBLIC / "photos/cassettes/so.jpg",
    "51dd90aa-368a-40a9-b6d7-cf48ca8533af.jpg": PUBLIC / "photos/cassettes/gl.jpg",
    "794a11b2-ad09-4231-a64a-a497263f1952.jpg": PUBLIC / "photos/cassettes/dr.jpg",
    "eddeeae7-2555-4713-a284-1c7a67cc9dd3.jpg": PUBLIC / "photos/cassettes/sv.jpg",
    "58450865-fc97-4bcb-9ca9-805dc41c048f.jpg": PUBLIC / "photos/cassettes/up.jpg",
    "3a36f591-2155-4733-8462-bfc1f5722d5e.jpg": PUBLIC / "photos/cassettes/fl.jpg",
    "a2a1cace-f161-4937-95f4-0c19ffcaa2f0.jpg": PUBLIC / "photos/cassettes/rf.jpg",
    "6555e5ab-343a-4e1b-9351-44d61d4017d6.jpg": PUBLIC / "photos/joint.jpg",
    "48a8e70d-fec6-4088-9b57-4b703d58c7e7.jpg": PUBLIC / "photos/mini.jpg",
    "c54cb0c0-7da8-47ae-9d96-10f7f1543ed0.jpg": PUBLIC / "photos/hill.jpg",
    "98aadbcc-4205-4874-b1ec-42d28b5c92d9.jpg": PUBLIC / "photos/front.jpg",
    "34c2de0a-860e-4dc2-be7d-5b45da7061ab.jpg": PUBLIC / "photos/hall.jpg",
    "96b5f665-62da-43de-af45-fa32f6e647f3.jpg": PUBLIC / "photos/works.jpg",
    "053c1c33-eb1f-42c7-a238-5a528cd7badb.jpg": PUBLIC / "photos/variety.jpg",
    "7d817586-f07e-4257-b6ed-66bf1d4ef3df.jpg": PUBLIC / "media/facade.webp",
    "99267257-dcb6-4d4d-ad78-e187cd652971.jpg": PUBLIC / "media/veranda.webp",
    "3d43765d-1efd-4d3c-98a3-4ac6f7c65429.jpg": PUBLIC / "media/workshop.webp",
    "cbe9a8ad-12e4-4a50-b89e-350ae1adca3c.jpg": PUBLIC / "media/table.webp",
    "833fd859-49d5-4e5a-9fed-8526c41d1fcb.jpg": PUBLIC / "media/delivery.webp",
    "8da62207-7f54-4c53-b21d-056ebbc7be44.jpg": PUBLIC / "media/hangar.webp",
    "34c2de0a-860e-4dc2-be7d-5b45da7061ab.jpg": PUBLIC / "media/interior.webp",
}


def badge(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=size * 0.16, fill=(23, 60, 53, 232))
    height = size * 0.70
    width = height * (50 / 98)
    x0 = (size - width) / 2
    y0 = (size - height) / 2
    stroke = max(2, size // 36)
    draw.rectangle((x0, y0, x0 + width, y0 + height), outline=(244, 241, 232, 255), width=stroke)
    inset = width * 0.14
    draw.rectangle((x0 + inset, y0 + inset * 1.6, x0 + width - inset, y0 + height - inset * 1.6), fill=(231, 215, 184, 255))
    radius = max(2, size // 26)
    for cx, cy in ((x0, y0), (x0 + width, y0), (x0, y0 + height), (x0 + width, y0 + height)):
        draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=(244, 241, 232, 255))
    return image


def place(source: Path, dest: Path) -> None:
    image = Image.open(source).convert("RGB")
    mark = badge(max(88, image.width // 11))
    image.paste(mark, (int(image.width * 0.035), int(image.height * 0.035)), mark)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.suffix == ".webp":
        image.save(dest, "WEBP", quality=86, method=6)
    else:
        image.save(dest, "JPEG", quality=90, optimize=True)


def share_card() -> None:
    image = Image.open(PUBLIC / "media/facade.webp").convert("RGB")
    target_w, target_h = 1200, 630
    scale = max(target_w / image.width, target_h / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    left = (resized.width - target_w) // 2
    top = (resized.height - target_h) // 3
    card = resized.crop((left, top, left + target_w, top + target_h))
    mark = badge(84)
    card.paste(mark, (36, 36), mark)
    font = ImageFont.truetype(str(PUBLIC / "type/PlayfairDisplay_400Regular.ttf"), 72)
    draw = ImageDraw.Draw(card)
    draw.text((140, 28), "JACK’S HILL", font=font, fill=(244, 241, 232, 255))
    card.save(PUBLIC / "og.jpg", "JPEG", quality=88, optimize=True)


def touch_icon() -> None:
    mark = badge(180)
    mark.save(PUBLIC / "__grok/icon-180.png")


def main() -> None:
    for name, dest in FILES.items():
        place(SRC / name, dest)
        print(dest.relative_to(ROOT), dest.stat().st_size)
    share_card()
    touch_icon()
    print("og", (PUBLIC / "og.jpg").stat().st_size)


if __name__ == "__main__":
    main()
