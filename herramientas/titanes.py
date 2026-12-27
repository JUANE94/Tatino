"""Pinta las figuras completas de los tres titanes para Ecos del Olympo con el propio dibujo de El asalto al Olimpo."""
import shutil
from base64 import b64decode
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--allow-file-access-from-files'])
    page = browser.new_page(viewport={'width': 960, 'height': 540})
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto((base / 'index.html').as_uri())
    page.wait_for_timeout(2500)
    # Cells of 450 x 440 with the feet at (225, 400), looking right
    url = page.evaluate("""()=>{const cv=document.createElement('canvas');cv.width=1350;cv.height=440;const g=cv.getContext('2d'),old=c;c=g
      try{for(const n of [0,1,2]){g.save();g.translate(225+n*450,400);g.scale(5,5);arena.fighter(n,{x:0,y:0,dir:1,step:0},1);g.restore()}}finally{c=old}return cv.toDataURL()}""")
    browser.close()
Image.open(BytesIO(b64decode(url.split(',')[1]))).save(base / 'arte/titanes.webp', quality=88, method=6)
