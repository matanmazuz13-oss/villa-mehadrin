"""Bundle the whole site into one self-contained HTML file: dist/villa-mehadrin.html

Fonts, CSS, scripts and photos all go inside the file, so it opens with a double-click
and can be sent as a single file (WhatsApp, email, Drive) for review.
Run:  python3 build-single.py
"""
import base64, json, pathlib, re

d = pathlib.Path(__file__).parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
html = (d / "index.html").read_text()

# Fonts: drop the preloads and put the font files inside the CSS.
html = re.sub(r'\s*<link rel="preload"[^>]*as="font"[^>]*>', "", html)
fonts = re.sub(r"url\(\.\./fonts/([^)]+)\)",
               lambda m: "url(data:font/woff2;base64," + b64(d / "fonts" / m.group(1)) + ")",
               (d / "css/fonts.css").read_text())

for href, text in {"css/fonts.css": fonts,
                   "css/leaflet.css": (d / "css/leaflet.css").read_text(),
                   "css/style.css": (d / "css/style.css").read_text()}.items():
    tag = f'<link rel="stylesheet" href="{href}">'
    assert tag in html, tag
    html = html.replace(tag, "<style>\n" + text + "\n</style>")

# Share image only works from a real web address, so it is left out of the single file.
html = re.sub(r'\s*<meta (property|name)="(og|twitter):image[^>]*>', "", html)
html = html.replace('"image": "img/og-share.jpg",', "")

for img in (d / "img").glob("*.png"):
    html = html.replace("img/" + img.name, "data:image/png;base64," + b64(img))

# Photos: every photo is stored once, in a lookup the page code reads from.
photos = {p.stem: "data:image/jpeg;base64," + b64(p) for p in sorted((d / "img/photos").glob("*.jpg"))}
main = (d / "js/main.js").read_text()
old = "const photo = (k) => `img/photos/${k}.jpg`;"
assert old in main, "photo() helper changed in js/main.js; update build-single.py"
main = main.replace(old, "const photo = (k) => window.__PHOTOS[k];")
# Photos written straight into index.html get filled in by a short script, so none is stored twice.
html = re.sub(r'(src|srcset)="img/photos/([\w-]+)\.jpg"', r'data-\1-photo="\2"', html)
fill = ("document.querySelectorAll('[data-src-photo],[data-srcset-photo]').forEach(function(e){"
        "if(e.dataset.srcsetPhoto)e.srcset=__PHOTOS[e.dataset.srcsetPhoto];"
        "if(e.dataset.srcPhoto)e.src=__PHOTOS[e.dataset.srcPhoto];});")
html = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n<script>window.__PHOTOS=" + json.dumps(photos)
              + ";</script>", html, count=1)

for name, js in (("leaflet", (d / "js/leaflet.js").read_text()), ("main", main)):
    tag = f'<script src="js/{name}.js"></script>'
    assert tag in html, tag
    js = js.replace("</script", "<\\/script")
    if name == "main":
        js = fill + "\n" + js
    html = html.replace(tag, "<script>\n" + js + "\n</script>")

for leftover in ('img/photos/', 'href="css', 'src="img', 'src="js', 'href="img', "../fonts", 'href="fonts'):
    assert leftover not in html, leftover

out = d.parent / "dist" / "villa-mehadrin.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html)
print(out, len(html) // 1024, "KB")
