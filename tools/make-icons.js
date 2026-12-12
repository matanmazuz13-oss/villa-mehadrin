// Usage: node tools/make-icons.js
// Draws the tab icons and the link-preview image (img/og-share.jpg) from the logo (img/logo.svg),
// with the site's own fonts and hero photo.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.resolve(__dirname, '..');

const font64 = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'fonts', f)).toString('base64');
const fonts = `
  @font-face { font-family: HD; src: url(${font64('suez-one-hebrew.woff2')}); }
  @font-face { font-family: TX; src: url(${font64('heebo-hebrew.woff2')}); font-weight: 400 700; }
  * { margin: 0; box-sizing: border-box; }`;
// the logo, in the colour of its surroundings
const logo = fs.readFileSync(path.join(root, 'img/logo.svg'), 'utf8')
  .replace(/<title>.*?<\/title>/, '').replace(/ width="\d+" height="\d+" color="[^"]*"/, '');

// round = rounded square with see-through corners (browser tabs); square for iPhone, which rounds it itself
const icon = (size, round) => `<html dir="rtl"><style>${fonts}
  html, body { background: transparent; }
  i { width: ${size}px; height: ${size}px; background: #111; display: grid; place-items: center; border-radius: ${round ? Math.round(size * .24) : 0}px; color: #c9a24c; }
  svg { width: ${Math.round(size * (round ? .82 : .74))}px; height: ${Math.round(size * (round ? .82 : .74))}px; }
</style><body><i>${logo}</i></body></html>`;

const og = `<html dir="rtl"><style>${fonts}
  body { width: 1200px; height: 630px; position: relative; overflow: hidden; color: #fff; font-family: TX; }
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 40%; }
  .shade { position: absolute; inset: 0; background: linear-gradient(to left, rgba(0,0,0,.78), rgba(0,0,0,.25) 70%), linear-gradient(to top, rgba(0,0,0,.55), transparent 60%); }
  .t { position: absolute; right: 72px; bottom: 72px; }
  .mark { display: block; width: 104px; height: 104px; color: #c9a24c; margin-bottom: 22px; }
  .mark svg { width: 100%; height: 100%; }
  h1 { font: 400 108px/1.08 HD; }
  p { font-size: 34px; margin-top: 18px; opacity: .95; }
</style><body><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(root, 'img/photos/pool.jpg')).toString('base64')}"><div class="shade"></div>
  <div class="t"><span class="mark">${logo}</span><h1>וילת בוטיק מהדרין</h1><p>אור הגנוז, ליד מירון · בריכה · חצר · גג משחקים</p></div></body></html>`;

(async () => {
  const browser = await chromium.launch();
  const shot = async (html, w, h, out, type = 'png') => {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.setContent(html, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(root, out), type, ...(type === 'jpeg' ? { quality: 86 } : { omitBackground: true }) });
    await p.close();
    console.log(out);
  };
  await shot(icon(64, true), 64, 64, 'img/favicon.png');
  await shot(icon(192, true), 192, 192, 'img/icon-192.png');
  await shot(icon(180), 180, 180, 'img/apple-touch-icon.png');
  await shot(og, 1200, 630, 'img/og-share.jpg', 'jpeg');
  await browser.close();
})();
