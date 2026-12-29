"""Exporta la Lía de Ecos de la Tierra para la tarjeta del selector compartido."""
from base64 import b64decode
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    page.add_init_script('window.requestAnimationFrame = () => 0')
    page.goto(f'http://127.0.0.1:{server.server_port}/lete/')
    page.wait_for_function("scene === 'title' && cuerpo.ready()", polling=50)
    url = page.evaluate("""() => {
      const sprite = document.createElement('canvas'), screen = c
      sprite.width = 880
      sprite.height = 600
      c = sprite.getContext('2d')
      time = 160
      try { lia(440, 562, 1, 4) } finally { c = screen }
      return sprite.toDataURL('image/webp', 0.94)
    }""")
    assert url.startswith('data:image/webp;')
    (root / 'arte/exploradora.webp').write_bytes(b64decode(url.split(',')[1]))
    browser.close()
    server.shutdown()
