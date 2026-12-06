// Renders the link-preview card, public/og.png (1200 × 630): the name and role over the calm part of the hero's evening
// sky (the same gradient and sun glow as .art[data-art='sky'] in global.css), without the busy ASCII hills behind the
// text. Run it after changing the name or the role:
//   node scripts/og.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import sharp from 'sharp'; // comes with Astro (its image service)

const require = createRequire(import.meta.url);
// Inlined as data URLs: a page set from a string may not load file:// fonts.
const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(require.resolve(`${pkg}/files/${file}`)).toString('base64')}`;
const sans = font('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2');
const mono = font('@fontsource-variable/geist-mono', 'geist-mono-latin-wght-normal.woff2');

// The same words as src/data/site.ts, as plain text so this script needs no build step.
const html = `<!doctype html><html><head><style>
  @font-face { font-family: G; src: url(${sans}); font-weight: 100 900; }
  @font-face { font-family: M; src: url(${mono}); font-weight: 100 900; }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; padding: 84px 88px; color: #fff; font-family: G;
         -webkit-font-smoothing: antialiased;
         background:
           radial-gradient(circle at 80% 78%, rgb(255 214 140 / 0.55), transparent 16%),
           radial-gradient(circle at 80% 78%, rgb(255 178 90 / 0.55), transparent 32%),
           linear-gradient(180deg, #2a2a66 0%, #4f3a86 28%, #8e4d8f 50%, #d4667a 66%, #f39257 78%, #ffc56f 88%, #f6a874 100%); }
  .sun { position: absolute; left: calc(80% - 70px); top: calc(78% - 70px); width: 140px; height: 140px; border-radius: 50%;
         background: radial-gradient(circle at 40% 38%, #fff8dc, #ffe7a3 55%, #ffd27a); box-shadow: 0 0 60px 18px rgb(255 160 70 / 0.55); }
  .tag { font: 500 22px/1 M; letter-spacing: 0.14em; text-transform: uppercase; color: #9ff0c4; }
  .name { margin-top: 26px; font-weight: 650; font-size: 96px; line-height: 1; letter-spacing: -0.035em; }
  .role { margin-top: 22px; font-size: 38px; line-height: 1.25; color: #f1e9ff; }
  .meta { margin-top: 22px; font: 400 24px/1.4 M; color: #e7dcf7; }
  .dot { display: inline-block; width: 12px; height: 12px; margin-right: 12px; border-radius: 50%; background: #3ddc84; vertical-align: 2px; }
</style></head><body>
  <div class="sun"></div>
  <p class="tag">Portfolio</p>
  <p class="name">Ishan Sharma</p>
  <p class="role">Software engineer, backend and full-stack</p>
  <p class="meta"><span class="dot"></span>Open to internships</p>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const missing = await page.evaluate(() => [...document.fonts].filter((f) => f.status !== 'loaded').map((f) => f.family));
if (missing.length) throw new Error(`fonts did not load: ${missing.join(', ')}`);
// A 256-colour palette with dithering keeps the sky smooth and the file well under 200 kB.
const png = await sharp(await page.screenshot({ type: 'png' })).png({ palette: true, colours: 256, dither: 1, effort: 10 }).toBuffer();
writeFileSync('public/og.png', png);
await browser.close();
console.log('wrote public/og.png');
