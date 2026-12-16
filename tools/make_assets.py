#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (PIL): praça pública com
urna transparente enchendo de cédulas e mural de propostas."""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
CORES = [(46, 125, 79), (179, 57, 46), (49, 89, 127), (166, 124, 0)]


def fonte(tamanho):
    for caminho in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(caminho):
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def cena(cedulas):
    img = Image.new("RGB", (960, 600), (188, 217, 232))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 380, 960, 600], fill=(203, 191, 160))
    for x, larg, alt in ((40, 130, 210), (210, 95, 160), (770, 140, 225)):
        d.rectangle([x, 380 - alt, x + larg, 380], fill=(168, 154, 125), outline=(107, 101, 82), width=3)
        for wy in range(380 - alt + 16, 360, 36):
            for wx in range(x + 14, x + larg - 20, 34):
                d.rectangle([wx, wy, wx + 18, wy + 20], fill=(246, 236, 215))
    for cx in (330, 640):
        d.ellipse([cx - 52, 250, cx + 52, 354], fill=(74, 125, 79), outline=(51, 87, 47), width=3)
        d.rectangle([cx - 6, 340, cx + 6, 400], fill=(107, 74, 47))
    # mural de propostas à esquerda
    d.rectangle([56, 420, 356, 566], fill=(138, 111, 77), outline=(107, 74, 47), width=6)
    for i, cor in enumerate(CORES):
        x = 76 + (i % 2) * 140
        y = 440 + (i // 2) * 64
        d.rectangle([x, y, x + 120, y + 52], fill=(253, 250, 242))
        d.ellipse([x + 52, y - 8, x + 68, y + 8], fill=(179, 57, 46))
        d.rectangle([x + 10, y + 14, x + 10 + 18 + cedulas * 4, y + 30], fill=cor)
        d.text((x + 10, y + 34), f"P{i + 1}", font=fonte(16), fill=(51, 48, 42))
    # urna transparente no centro
    d.rectangle([410, 300, 560, 540], outline=(49, 89, 127), width=6)
    d.rectangle([404, 286, 566, 306], fill=(49, 89, 127))
    for i in range(cedulas):
        y = 522 - i * 20
        d.rectangle([424, y, 546, y + 16], fill=(253, 250, 242), outline=(107, 101, 82))
        d.rectangle([430, y + 4, 452, y + 12], fill=CORES[i % 4])
    d.rounded_rectangle([408, 252, 562, 282], 14, fill=(179, 57, 46))
    d.text((428, 259), "lacre de brinquedo", font=fonte(16), fill=(255, 255, 255))
    d.rectangle([36, 26, 720, 116], fill=(253, 250, 242), outline=(74, 70, 60), width=3)
    d.text((54, 40), "ARA 985 — Democracia Digital", font=fonte(30), fill=(51, 48, 42))
    d.text((54, 80), "praça pública · urna transparente · SIMULAÇÃO ROTULADA", font=fonte(18), fill=(107, 101, 82))
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    cena(9).save(os.path.join(ASSETS, "print.png"))
    quadros = [cena(n) for n in range(1, 11)]
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=260, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
