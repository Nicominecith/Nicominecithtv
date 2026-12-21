#!/usr/bin/env python3
"""Generate the Homebrew Channel listing graphics (repo/assets/*.png) and the Android launcher icons.
These are illustrative mock-ups drawn with Pillow. Replace the PNGs with real TV screenshots (same file names) any time."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "repo", "assets")
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"
def font(sz, bold=False): return ImageFont.truetype(F % ("-Bold" if bold else ""), sz)
BG, CARD, RED, RED2, TXT, DIM = (18, 10, 16), (35, 21, 33), (179, 32, 47), (226, 58, 74), (239, 233, 218), (150, 142, 135)
logo = Image.open(os.path.join(ROOT, "webos", "logo.png")).convert("RGBA")

def circ(img, d, xy, r, fill=None, outline=None, w=0):
    d.ellipse([xy[0]-r, xy[1]-r, xy[0]+r, xy[1]+r], fill=fill, outline=outline, width=w)
def paste_logo(img, cx, cy, r):
    l = logo.resize((2*r, 2*r)); m = Image.new("L", (2*r, 2*r), 0); ImageDraw.Draw(m).ellipse([0, 0, 2*r-1, 2*r-1], fill=255)
    img.paste(l, (cx-r, cy-r), m)
def grad(w, h, c1, c2):
    g = Image.new("RGB", (w, h)); d = ImageDraw.Draw(g)
    for y in range(h):
        t = y / max(1, h-1); d.line([(0, y), (w, y)], fill=tuple(int(c1[i]+(c2[i]-c1[i])*t) for i in range(3)))
    return g
def gear(d, cx, cy, r, col):
    import math
    for k in range(8):
        a = k*math.pi/4; x, y = cx+math.cos(a)*r, cy+math.sin(a)*r
        d.line([(cx+math.cos(a)*r*.7, cy+math.sin(a)*r*.7), (x, y)], fill=col, width=int(r*.45))
    circ(None, d, (cx, cy), int(r*.78), fill=col); circ(None, d, (cx, cy), int(r*.34), fill=CARD)
def bar(img, d, active="Live", w=1280, h=720):
    d.rounded_rectangle([24, 18, w-24, 92], 20, fill=(28, 16, 25))
    paste_logo(img, 62, 55, 24); d.text((98, 38), "NICOMINECITH TV", font=font(22, True), fill=TXT)
    d.text((98, 64), "Live now", font=font(12), fill=DIM)
    x = 400
    for t in ["Live", "Categories", "Favorites", "Following", "Recent"]:
        tw = d.textlength(t, font=font(15)); on = t == active
        d.rounded_rectangle([x, 36, x+tw+30, 74], 19, fill=RED if on else (46, 36, 44), outline=(90, 80, 88)); d.text((x+15, 45), t, font=font(15), fill=TXT); x += tw+40
    d.rounded_rectangle([x, 36, x+170, 74], 19, fill=(46, 36, 44), outline=(90, 80, 88)); d.text((x+16, 46), "Search…", font=font(14), fill=DIM)
    gx = w-70; d.rounded_rectangle([gx-24, 36, gx+24, 74], 19, fill=(46, 36, 44), outline=(90, 80, 88)); gear(d, gx, 55, 14, TXT)
def notif(img, d, x, y, name="streamer_one", title="Ranked grind – road to Radiant", game="Valorant", s=1.0):
    w, h = int(520*s), int(112*s)
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([x, y+8, x+w, y+h+8], 18, fill=(0, 0, 0, 150)); sh = sh.filter(ImageFilter.GaussianBlur(14)); img.paste(sh, (0, 0), sh)
    d = ImageDraw.Draw(img); d.rounded_rectangle([x, y, x+w, y+h], 18, fill=(34, 34, 38), outline=(70, 70, 76))
    r = int(34*s); cx, cy = x+int(22*s)+r, y+h//2
    circ(img, d, (cx, cy), r+3, fill=RED2); circ(img, d, (cx, cy), r, fill=(88, 70, 90)); d.text((cx-int(10*s), cy-int(20*s)), name[0].upper(), font=font(int(38*s), True), fill=TXT)
    tx = cx+r+int(20*s); d.text((tx, y+int(14*s)), name, font=font(int(24*s), True), fill=(255, 255, 255))
    nw = d.textlength(name, font=font(int(24*s), True)); d.text((tx+nw+8, y+int(14*s)), "is now live", font=font(int(24*s)), fill=(255, 102, 115))
    d.text((tx, y+int(50*s)), title, font=font(int(18*s)), fill=TXT); d.text((tx, y+int(78*s)), game, font=font(int(16*s)), fill=DIM)
def save(img, name): img.save(os.path.join(OUT, name), optimize=True); print("wrote", name)

os.makedirs(OUT, exist_ok=True)
# 1) banner
im = grad(1280, 640, (30, 12, 22), (120, 22, 40)).convert("RGBA"); d = ImageDraw.Draw(im)
paste_logo(im, 230, 320, 130); circ(im, d, (230, 320), 138, outline=RED2, w=6)
d.text((420, 190), "Nicominecith TV", font=font(76, True), fill=(255, 255, 255))
d.text((424, 290), "A lean Twitch client for your LG webOS TV", font=font(32), fill=TXT)
x = 424
for t in ["Live chat", "7TV + BetterTTV emotes", "Live alerts", "English / German"]:
    tw = d.textlength(t, font=font(24)); d.rounded_rectangle([x, 380, x+tw+36, 430], 25, fill=(255, 255, 255, 30), outline=(255, 255, 255)); d.text((x+18, 391), t, font=font(24), fill=TXT); x += tw+50
d.text((424, 470), "Free  ·  open source  ·  updates through Homebrew Channel", font=font(26), fill=(255, 190, 196))
save(im.convert("RGB"), "banner.png")
# 2) live screen
im = Image.new("RGB", (1280, 720), BG); d = ImageDraw.Draw(im); bar(im, d, "Live")
names = [("streamer_one", "Ranked grind – road to Radiant", "Valorant", "12.4K"), ("coolcaster", "Morning chill + chat", "Just Chatting", "8.1K"), ("pixelqueen", "Speedrun attempts", "Minecraft", "5.6K"), ("retrofan", "Collecting all the badges", "Pokémon", "3.2K"), ("nightowl", "Late night lofi", "Music", "2.9K"), ("tacticalnick", "Tournament day 2", "The Finals", "2.4K")]
for i, (n, t, g, v) in enumerate(names):
    cx, cy = 24+(i % 3)*410, 120+(i//3)*290
    d.rounded_rectangle([cx, cy, cx+390, cy+270], 18, fill=CARD)
    tn = grad(390, 190, (60+i*14, 24, 50), (20, 12, 30)); m = Image.new("L", (390, 190), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, 389, 189], 18, fill=255); im.paste(tn, (cx, cy), m)
    d.rounded_rectangle([cx+12, cy+12, cx+74, cy+38], 6, fill=RED2); d.text((cx+22, cy+15), "LIVE", font=font(15, True), fill=(255, 255, 255))
    d.text((cx+300, cy+160), v, font=font(17, True), fill=(255, 255, 255))
    d.text((cx+16, cy+200), n, font=font(20, True), fill=TXT); d.text((cx+16, cy+228), g + "  ·  " + t[:26], font=font(14), fill=DIM)
d = ImageDraw.Draw(im); d.rounded_rectangle([420, 124, 424, 124], 1, fill=BG)
save(im, "screen-live.png")
# 3) live notification over stream
im = grad(1280, 720, (14, 30, 52), (8, 10, 22)).convert("RGBA"); d = ImageDraw.Draw(im)
d.rounded_rectangle([60, 60, 840, 500], 14, fill=(0, 0, 0, 120)); d.text((340, 260), "▶", font=font(90), fill=(255, 255, 255, 70))
d.rounded_rectangle([880, 60, 1250, 500], 14, fill=(20, 14, 20, 230))
for i, (u, m) in enumerate([("viewer_a", "that play was insane"), ("viewer_b", "PogChamp"), ("mod_c", "welcome everyone"), ("viewer_d", "gg"), ("viewer_e", "clip it!")]):
    d.text((900, 90+i*54), u, font=font(15, True), fill=(120, 200, 255)); d.text((900+d.textlength(u, font=font(15, True))+8, 90+i*54), m, font=font(15), fill=TXT)
notif(im, d, 700, 30, s=1.0)
d = ImageDraw.Draw(im); d.text((60, 560), "Live notifications for the channels you follow", font=font(34, True), fill=(255, 255, 255)); d.text((60, 612), "Appears on every screen, also while you watch a stream.", font=font(22), fill=TXT)
save(im.convert("RGB"), "screen-notification.png")
# 4) settings
im = Image.new("RGB", (1280, 720), BG); d = ImageDraw.Draw(im); bar(im, d, "")
cards = [("Language", "English · OK: Deutsch"), ("System: Check for updates", "Version 2.20.0 · OK to check"), ("Repositories", "1 source · OK to manage"), ("Automatic update check", "On (at startup, at most every 6 h)"), ("Live notifications", "On (followed channels)"), ("Notification style", "Overlay (with profile picture)"), ("Chat size", "Medium"), ("Boot animation", "Random (1–500)")]
for i, (a, b) in enumerate(cards):
    cx, cy = 24+(i % 2)*630, 120+(i//2)*140
    d.rounded_rectangle([cx, cy, cx+610, cy+120], 18, fill=CARD, outline=RED2 if i == 0 else (60, 48, 58), width=3 if i == 0 else 1)
    d.text((cx+26, cy+24), a, font=font(24, True), fill=TXT); d.text((cx+26, cy+68), b, font=font(19), fill=DIM)
save(im, "screen-settings.png")
# Android launcher icons + TV banner
res = os.path.join(ROOT, "android", "app", "src", "main", "res")
for dpi, px in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
    os.makedirs(os.path.join(res, "mipmap-" + dpi), exist_ok=True)
    ic = Image.new("RGBA", (px, px), BG + (255,)); l = logo.resize((int(px*.82), int(px*.82))); ic.paste(l, ((px-l.width)//2, (px-l.height)//2), l)
    ic.convert("RGB").save(os.path.join(res, "mipmap-" + dpi, "ic_launcher.png"))
os.makedirs(os.path.join(res, "drawable"), exist_ok=True)
bn = grad(320, 180, (30, 12, 22), (120, 22, 40)); bd = ImageDraw.Draw(bn); l = logo.resize((96, 96)); bn.paste(l, (24, 42), l); bd.text((136, 62), "Nicominecith", font=font(22, True), fill=(255, 255, 255)); bd.text((136, 92), "TV", font=font(34, True), fill=(255, 190, 196))
bn.save(os.path.join(res, "drawable", "banner.png"))
print("icons ok")
