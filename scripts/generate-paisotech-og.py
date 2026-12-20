"""Generate PaisoTech social share (OG) images from the homepage hero image."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[1]
HERO = REPO / "public/images/starter/hero/hero-image-paiso.webp"
LOGO = REPO / "public/images/starter/logo/paisotech-wordmark-white.png"
OUT_DIR = REPO / "public/images/og"

W, H = 1200, 630
CYAN = (24, 178, 232, 255)
WHITE = (248, 251, 255, 255)
MUTED = (202, 219, 244, 255)
SHADOW = (2, 8, 24, 210)


def load_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    candidates = [
        r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def cover_hero() -> Image.Image:
    image = Image.open(HERO).convert("RGB")
    target_ratio = W / H
    ratio = image.width / image.height

    if ratio > target_ratio:
        new_width = int(image.height * target_ratio)
        left = (image.width - new_width) // 2
        image = image.crop((left, 0, left + new_width, image.height))
    else:
        new_height = int(image.width / target_ratio)
        top = (image.height - new_height) // 2
        image = image.crop((0, top, image.width, top + new_height))

    return image.resize((W, H), Image.Resampling.LANCZOS).convert("RGBA")


def draw_text(draw, xy, text, font, fill):
    x, y = xy
    draw.text((x + 2, y + 3), text, font=font, fill=SHADOW)
    draw.text((x, y), text, font=font, fill=fill)


def make_image(lang: str) -> None:
    image = cover_hero()

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Keep the equipment photo visible while ensuring text contrast.
    draw.rectangle((0, 0, W, H), fill=(4, 14, 36, 142))
    for x in range(W):
        alpha = int(118 * max(0.0, 1 - x / 900) ** 1.2)
        draw.line([(x, 0), (x, H)], fill=(3, 12, 34, alpha))
    for y in range(H):
        alpha = int(72 * max(0.0, (y - 420) / 210))
        draw.line([(0, y), (W, y)], fill=(2, 8, 22, alpha))

    image = Image.alpha_composite(image, overlay)
    draw = ImageDraw.Draw(image)

    draw.rounded_rectangle((58, 42, 332, 104), radius=16, fill=(3, 12, 34, 158))

    logo = Image.open(LOGO).convert("RGBA")
    logo_width = 248
    logo_height = round(logo.height * logo_width / logo.width)
    logo = logo.resize((logo_width, logo_height), Image.Resampling.LANCZOS)
    image.alpha_composite(logo, (74, 55))

    draw.rounded_rectangle((74, 145, 142, 153), radius=4, fill=CYAN)

    if lang == "zh":
        title_font = load_font(58)
        subtitle_font = load_font(30, False)
        tag_font = load_font(26, False)
        lines = ["小型高压氢气压缩机", "与增压充装设备制造商"]
        y = 184
        for line in lines:
            draw_text(draw, (72, y), line, title_font, WHITE)
            y += 76

        draw_text(
            draw,
            (74, 354),
            "25–50 Nm³/h · 7.5/11 kW 主力机型",
            subtitle_font,
            (224, 237, 255, 255),
        )
        draw_text(
            draw,
            (74, 405),
            "气瓶充装  |  分布式供氢  |  撬装集成",
            tag_font,
            MUTED,
        )
    else:
        title_font = load_font(47)
        subtitle_font = load_font(29, False)
        tag_font = load_font(25, False)
        lines = [
            "Compact High-Pressure Hydrogen",
            "Compressors & Filling Packages",
        ]
        y = 188
        for line in lines:
            draw_text(draw, (72, y), line, title_font, WHITE)
            y += 66

        draw_text(
            draw,
            (74, 354),
            "Core range: 25–50 Nm³/h · 7.5/11 kW",
            subtitle_font,
            (224, 237, 255, 255),
        )
        draw_text(
            draw,
            (74, 405),
            "Cylinder filling  |  Distributed H2 supply  |  Skid packages",
            tag_font,
            MUTED,
        )

    url_font = load_font(24, False)
    draw_text(draw, (74, 548), "www.paisotech.com", url_font, (142, 211, 255, 255))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    output = OUT_DIR / f"paisotech-og-{lang}.jpg"
    image.convert("RGB").save(output, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"{output}: {output.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    make_image("zh")
    make_image("en")
