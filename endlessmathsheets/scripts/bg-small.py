# Makes the small screen copy of every page border: src/static/backgrounds/sm/<name>.webp.
# The sheet shows the small copy at once and swaps in the full image when it arrives
# (printing always waits for the full image). Run after adding or changing a border:
#   python -I scripts/bg-small.py
import os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'static', 'backgrounds')
OUT = os.path.join(ROOT, 'sm')
os.makedirs(OUT, exist_ok=True)
for name in sorted(os.listdir(ROOT)):
    if not name.endswith('.webp'):
        continue
    im = Image.open(os.path.join(ROOT, name)).convert('RGB')
    a = np.asarray(im, dtype=int)
    gray = int(np.abs(a[..., 0] - a[..., 1]).max()) <= 12 and int(np.abs(a[..., 1] - a[..., 2]).max()) <= 12
    w = 720
    h = round(im.height * w / im.width)
    sm = im.resize((w, h), Image.LANCZOS)
    if gray:
        sm = sm.convert('L')
    out = os.path.join(OUT, name)
    sm.save(out, 'WEBP', quality=70, method=6)
    print(f'{name:36} {os.path.getsize(os.path.join(ROOT, name)) // 1024:4} KB -> {os.path.getsize(out) // 1024:3} KB')
