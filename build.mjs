// Builds index.html from src/. Each product is one file pair in src/products: NN-name.json and NN-name.panel.html (NN = order).
// To take a product off the site, delete its files or put "show": false in its .json. Run: npm run build
import { readFileSync as read, writeFileSync as write, readdirSync as dir } from 'node:fs';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const P = dir('src/products').filter(f => f.endsWith('.json')).sort().map(f => ({ ...JSON.parse(read('src/products/' + f, 'utf8')), panel: read('src/products/' + f.replace('.json', '.panel.html'), 'utf8').trim() })).filter(p => p.show !== false);
const groups = [...new Set(P.map(p => p.group))], year = new Date().getFullYear();

export const header = `<header>
<div class="top">
  <a class="logo" href="/" aria-label="DSE, home page"><img src="/assets/icons/dse.svg" width="34" height="36" alt=""><b>DSE</b><span>Data Science Enterprise</span></a>
  <button class="burger" type="button" aria-label="Menu" aria-expanded="false"><i></i></button>
  <nav aria-label="Main">
    <div class="drop"><button type="button" aria-expanded="false" aria-controls="pm">Our products</button>
      <div class="menu" id="pm">${groups.map(g => `<h4>${esc(g)}</h4>` + P.filter(p => p.group === g).map(p => `<a href="/#${p.id}"><img src="/assets/icons/${p.id}.png" alt="" width="44" height="44"><b>${esc(p.name)}<i>${esc(p.status)}</i></b><small>${esc(p.menu)}</small></a>`).join('')).join('')}</div></div>
    <a href="/#services">Services</a>
    <a href="/#about">About</a>
    <a class="btn" href="/#contact">Contact</a>
  </nav>
</div>
</header>`;
export const footer = `<footer><div class="in">
  <div class="own"><b>DSE</b><br>Data Science Enterprise<br><a href="mailto:info@dse.codes">info@dse.codes</a></div>
  <ul><b>Our products</b>${P.map(p => `<li><a href="/#${p.id}">${esc(p.name)}</a></li>`).join('')}</ul>
  <ul><b>Company</b><li><a href="/#services">Services</a></li><li><a href="/#about">About</a></li><li><a href="/#contact">Contact</a></li></ul>
  <p class="legal">© ${year} DSE, Data Science Enterprise. All rights reserved. The chart on this page is a drawing and not for navigation.</p>
</div></footer>`;

const products = P.map(p => `<section class="band prod ${p.water}" id="${p.id}"><div class="in">
  <div><p class="name"><img src="/assets/icons/${p.id}.png" alt="" width="56" height="56"><b>${esc(p.name)}<span>${esc(p.status)}</span></b></p>
  <h2>${esc(p.title)}</h2><p class="say1">${esc(p.text)}</p>
  <ul class="pts">${p.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <p class="links">${p.links.map(([t, u], i) => i < 2 && p.links.length > 1 || p.links.length === 1 ? `<a class="btn${i ? ' line' : ''}" href="${u}">${esc(t)}</a>` : `<a class="txt" href="${u}">${esc(t)}</a>`).join('')}</p></div>
  <figure class="shot">${p.panel}<figcaption>${esc(p.caption || 'Example screen')}</figcaption></figure>
</div></section>`).join('\n');

/* ---- the chart in the hero ---- */
const W = 800, H = 680, coast = y => 178 + 62 * Math.sin(y / 118 + .7) + 26 * Math.sin(y / 47 + 2) + (y - 340) * .12;
const curve = k => { const o = [0, 74, 168, 292][k], pts = []; for (let y = -20; y <= H + 20; y += 28) pts.push([coast(y * (1 - k * .05) + k * 16) + o + k * 11 * Math.sin(y / 70 + k * 1.7), y]);
  let d = `M${pts[0].map(v => v.toFixed(1))}`; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(v => v.toFixed(1))}`; } return d; };
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const rose = [665, 128], near = (x, y) => Math.hypot(x - rose[0], y - rose[1]) < 118 || P.some(p => x > p.mark[0] - 46 && x < p.mark[0] + 46 + p.name.length * 13 && Math.abs(y - p.mark[1]) < 40);
let depth = ''; for (let y = 34; y < H; y += 46) for (let x = 210; x < W - 10; x += 58) { const X = x + rnd() * 30 - 15, Y = y + rnd() * 24 - 12, d = X - coast(Y); if (d < 26 || near(X, Y)) continue; const v = d * .085 + rnd() * 5 + 1.5; depth += v < 12 ? `<text x="${X.toFixed(0)}" y="${Y.toFixed(0)}">${Math.floor(v)}<tspan font-size="9" dy="4">${Math.floor(v * 10 % 10)}</tspan></text>` : `<text x="${X.toFixed(0)}" y="${Y.toFixed(0)}">${Math.round(v)}</text>`; }
const ticks = (r1, r2, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), k = i % (n / 8) ? 0 : 6; return `M${(s * (r1 - k)).toFixed(1)} ${(-c * (r1 - k)).toFixed(1)}L${(s * r2).toFixed(1)} ${(-c * r2).toFixed(1)}`; }).join('');
const sea = P.filter(p => p.water !== 'land').sort((a, b) => a.mark[1] - b.mark[1]);
const route = `M${W + 20} 40` + (sea.length ? `C${W - 90} 70 ${sea[0].mark[0] + 130} ${sea[0].mark[1] - 60} ${sea[0].mark}` + sea.slice(1).map((p, i) => { const q = sea[i].mark, m = p.mark, y = (q[1] + m[1]) / 2; return `C${q[0]} ${y} ${m[0]} ${y} ${m}`; }).join('') : '') + `C${sea.at(-1).mark[0]} 600 330 560 ${(coast(640) + 14).toFixed(0)} 640`;
const chart = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Nautical chart with our products as marks">
<rect width="${W}" height="${H}" fill="#f4e0a3"/><path d="${curve(0)}L${W} ${H + 20}L${W} -20Z" fill="#b5d8ea"/><path d="${curve(1)}L${W} ${H + 20}L${W} -20Z" fill="#cfe6f2"/><path d="${curve(2)}L${W} ${H + 20}L${W} -20Z" fill="#e9f4f9"/><path d="${curve(3)}L${W} ${H + 20}L${W} -20Z" fill="#fff"/>
<g fill="none" stroke="#5b9dbd" stroke-width="1.3"><path d="${curve(1)}"/><path d="${curve(2)}"/><path d="${curve(3)}"/></g><path d="${curve(0)}" fill="none" stroke="#0d2a3a" stroke-width="2.4"/>
<g font-size="14" font-style="italic" fill="#46697c" aria-hidden="true">${depth}</g>
<g transform="translate(${rose}) rotate(-6)" fill="none" stroke="#a8206e" aria-hidden="true"><circle r="104" stroke-width="1.2"/><circle r="78" stroke-width="1"/><path d="${ticks(92, 104, 72)}" stroke-width="1.2"/><path d="${ticks(70, 78, 32)}"/><path d="M0 -122L9 -88H-9ZM0 -62L8 -8L62 0L8 8L0 62L-8 8L-62 0L-8 -8Z" fill="#a8206e" stroke="none"/></g>
<path d="${route}" fill="none" stroke="#a8206e" stroke-width="3" stroke-dasharray="14 9"/>
${P.map(p => `<a class="pin${p.water === 'land' ? ' dry' : ''}" href="#${p.id}" aria-label="${esc(p.name)}: ${esc(p.menu)}"><rect x="${p.mark[0] - 40}" y="${p.mark[1] - 34}" width="${92 + p.name.length * 12}" height="68" fill="transparent"/><circle class="ring" cx="${p.mark[0]}" cy="${p.mark[1]}" r="32" fill="#fff" stroke="${p.water === 'land' ? '#0d2a3a' : '#a8206e'}" stroke-width="3"/><clipPath id="c-${p.id}"><circle cx="${p.mark[0]}" cy="${p.mark[1]}" r="26"/></clipPath><image href="/assets/icons/${p.id}.png" x="${p.mark[0] - 27}" y="${p.mark[1] - 27}" width="54" height="54" clip-path="url(#c-${p.id})"/><text x="${p.mark[0] + 42}" y="${p.mark[1] + 7}">${esc(p.name)}</text></a>`).join('\n')}
</svg>`;

const version = Date.now().toString(36), fill = (t, v) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k]);
const vars = { header, footer, products, chart, version, names: esc(P.map(p => p.name).join(', ')) };
write('index.html', fill(read('src/index.template.html', 'utf8'), vars));
for (const f of dir('src').filter(f => f.endsWith('.page.html'))) write(f.replace('.page.html', '/index.html'), fill(read('src/' + f, 'utf8'), vars));   // src/name.page.html -> name/index.html
console.log('index.html built with', P.map(p => p.name).join(', '));
