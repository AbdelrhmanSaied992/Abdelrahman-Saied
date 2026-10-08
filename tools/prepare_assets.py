"""Optional asset refresh: requires Pillow. Original screenshots stay untouched."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets'
ASSETS.mkdir(exist_ok=True)

if not (ASSETS / 'manrope-latin.woff2').exists():
    urllib.request.urlretrieve('https://cdn.jsdelivr.net/fontsource/fonts/manrope:vf@latest/latin-wght-normal.woff2', ASSETS / 'manrope-latin.woff2')
if not (ASSETS / 'manrope-LICENSE.txt').exists():
    urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/OFL.txt', ASSETS / 'manrope-LICENSE.txt')
for source in (ROOT / 'screenshots').glob('*.png'):
    image = Image.open(source).convert('RGB')
    image = ImageOps.fit(image, (900, 540), method=Image.Resampling.LANCZOS, centering=(.5, 0))
    image.save(ASSETS / (source.stem + '.webp'), quality=80, method=6)
portrait = Image.open(ROOT / 'photo.jpg').convert('RGB')
ImageOps.fit(portrait, (192, 192), method=Image.Resampling.LANCZOS).save(ASSETS / 'portrait.webp', quality=85)

def font(size, bold=False):
    return ImageFont.truetype('C:/Windows/Fonts/' + ('arialbd.ttf' if bold else 'arial.ttf'), size)

canvas = Image.new('RGB', (1200, 630), '#f7f8f2')
d = ImageDraw.Draw(canvas)
ink, muted = '#182d26', '#657c58'
d.rounded_rectangle((823, 39, 1161, 591), radius=18, fill='#e0ead6')
for x in range(844, 1150, 15):
    for y in range(60, 580, 15):
        d.ellipse((x,y,x+1,y+1),fill='#c6d3b8')
d.text((58, 40), 'as.', font=font(48, True), fill=ink)
d.text((62, 136), 'ABDELRAHMAN SAIED', font=font(19, True), fill=muted)
d.text((58, 194), 'Strong backends.', font=font(70, True), fill=ink)
d.text((58, 277), 'Real-world impact.', font=font(70, True), fill=muted)
d.text((62, 389), 'Senior Backend Developer', font=font(26), fill=ink)
d.text((62, 437), 'Laravel / APIs / SaaS / AI integrations', font=font(22), fill='#5e6b62')
d.line((62, 507, 750, 507), fill='#d0d8c6', width=2)
d.text((62, 539), 'abdelrahman-saied.vercel.app', font=font(20), fill=ink)
d.rounded_rectangle((857, 223, 1128, 315), radius=9, fill='#254d38')
d.text((900, 253), 'Laravel API', font=font(25,True), fill='#f7f8f2')
d.line((992, 160, 992, 223), fill='#81966e', width=2)
d.line((992, 315, 992, 372), fill='#81966e', width=2)
for x,label in [(852,'Web'),(950,'Mobile'),(1057,'AI')]:
    d.rounded_rectangle((x,112,x+85,160),radius=5,fill='#f7f8f2',outline='#b4c2a4')
    d.text((x+13,128),label,font=font(16),fill=ink)
for x,label in [(852,'MySQL'),(950,'Redis'),(1057,'Jobs')]:
    d.rounded_rectangle((x,372,x+85,430),radius=5,fill='#f7f8f2',outline='#b4c2a4')
    d.text((x+10,392),label,font=font(15),fill=ink)
d.text((873,489),'Docker / AWS / CI-CD',font=font(18),fill='#4f6643')
canvas.save(ASSETS/'og-cover.png', optimize=True)
icon=Image.new('RGB',(180,180),ink)
ImageDraw.Draw(icon).text((22,42),'as.',font=font(88,True),fill='#d7eea8')
icon.save(ASSETS/'apple-touch-icon.png',optimize=True)
print('Optimized images and social cover created.')
