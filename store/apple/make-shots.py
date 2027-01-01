#!/usr/bin/env python3
"""The App Store's iPhone screenshots (1320x2868, 6.9 inch): a headline over each screen from the iPhone simulator, in Paisley's own colors.
  ~/projects/appstore-publish/build.sh store/apple/appstore.json --screens
  node ~/projects/appstore-publish/screens.mjs store/apple/appstore.json --devices "iPhone 17 Pro Max" --only <the names in SHOTS>
  python3 store/apple/make-shots.py            ->  store/apple/out/iphone-<lang>/N.jpg"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
FONT = str(HERE.parents[1] / "app/node_modules/@expo-google-fonts/baloo-2/800ExtraBold/Baloo2_800ExtraBold.ttf")
CREAM, PLUM, MAGENTA, TEAL, MARIGOLD, GREEN = "#FFF3DC", "#40163C", "#C2185B", "#0B6E83", "#F5A623", "#0E8A6E"
# screen@skin tone, ground, text, scallops
SHOTS = [("nails-painted@t3", MAGENTA, CREAM, MARIGOLD), ("henna-mixed@t5", MARIGOLD, PLUM, MAGENTA), ("nails-sticker-picked@t2", TEAL, CREAM, MARIGOLD),
         ("stain-deepest@t3", CREAM, PLUM, MAGENTA), ("studio-drawing@t4", GREEN, CREAM, MARIGOLD), ("nails-shapes@t6", MARIGOLD, PLUM, MAGENTA),
         ("gallery-full@t4", MAGENTA, CREAM, MARIGOLD), ("home@t3", TEAL, CREAM, MARIGOLD)]
HEADS = {
    "en": ["Paint all\nten nails", "Ink henna on\nboth hands", "Pop on stickers\nwith tweezers", "Watch it darken\nover two days", "Draw your\nown henna", "A new shape\nfor every nail", "Keep every\npair of hands", "No ads.\nNever online."],
    "es": ["Pinta las\ndiez uñas", "Pon henna en\nlas dos manos", "Pega stickers\ncon pinzas", "Mira cómo se\noscurece en dos días", "Dibuja tu\npropia henna", "Una forma para\ncada uña", "Guarda todas\ntus manos", "Sin anuncios.\nSin internet."],
    "pt": ["Pinte as\ndez unhas", "Faça henna nas\nduas mãos", "Cole adesivos\ncom pinça", "Veja escurecer\nem dois dias", "Desenhe a sua\nprópria henna", "Um formato para\ncada unha", "Guarde todas\nas suas mãos", "Sem anúncios.\nSem internet."],
    "hi": ["दसों नाखून\nरंगो", "दोनों हाथों पर\nमेहंदी लगाओ", "चिमटी से\nस्टिकर लगाओ", "दो दिन में रंग\nगहरा होते देखो", "अपनी मेहंदी\nखुद बनाओ", "हर नाखून का\nनया आकार", "अपने सारे\nहाथ सहेजो", "न विज्ञापन,\nन इंटरनेट"],
}
W, H, SHOT_W, BORDER, TOP, RADIUS, DROP = 1320, 2868, 1040, 16, 560, 140, 26

def rounded(size, radius):
    big = Image.new("L", (size[0] * 3, size[1] * 3), 0)
    ImageDraw.Draw(big).rounded_rectangle((0, 0, big.width - 1, big.height - 1), radius * 3, fill=255)
    return big.resize(size, Image.LANCZOS)

for lang, heads in HEADS.items():
    out = HERE / f"out/iphone-{lang}"
    out.mkdir(parents=True, exist_ok=True)
    for n, ((name, ground, ink, trim), head) in enumerate(zip(SHOTS, heads, strict=True), 1):
        page = Image.new("RGB", (W, H), ground)
        draw = ImageDraw.Draw(page)
        for i in range(11):  # the app's scalloped awning
            draw.ellipse((i * 132 - 66, -74, i * 132 + 66, 58), fill=trim, outline=PLUM, width=7)
        size = 158
        font = lambda: ImageFont.truetype(FONT, size, layout_engine=ImageFont.Layout.RAQM)
        while max(draw.textlength(line, font=font()) for line in head.split("\n")) > W - 150:
            size -= 2
        for i, line in enumerate(head.split("\n")):
            draw.text((W / 2, 292 + i * 166), line, font=font(), fill=ink, anchor="ms")
        shot = Image.open(HERE / f"out/screens/iPhone-17-Pro-Max/{lang}-light/{name}.png").convert("RGB")
        shot = shot.resize((SHOT_W, round(shot.height * SHOT_W / shot.width)), Image.LANCZOS)
        outer = (SHOT_W + 2 * BORDER, shot.height + 2 * BORDER)
        x = (W - outer[0]) // 2
        frame = Image.new("RGB", outer, PLUM)
        page.paste(frame, (x, TOP + DROP), rounded(outer, RADIUS))
        page.paste(frame, (x, TOP), rounded(outer, RADIUS))
        page.paste(shot, (x + BORDER, TOP + BORDER), rounded(shot.size, RADIUS - BORDER))
        page.save(out / f"{n}.jpg", quality=93)
    print(lang)
