// One-off: generates the flat-style SVG illustration sources (placeholders until real photos exist).
// Run: node scripts/gen-illustrations.mjs, then node scripts/rasterize-photos.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = 'src/assets/photos/';
for (const d of ['balcony', 'window', 'roof', 'home']) mkdirSync(OUT + d, { recursive: true });

const B = '#1f3a4d', A = '#b7791f', BG = '#faf8f4', LINE = '#e3ded4', SOFT = '#52606b', SKY = '#dfe9ee', WALL = '#f1ebdf', WALL2 = '#e6dcc8';

const svg = (inner, w = 800, h = 600) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">\n<defs>\n<pattern id="net" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 0H14M0 0V14" stroke="${B}" stroke-width="1.6" fill="none"/></pattern>\n</defs>\n${inner}\n</svg>\n`;

const sky = () => `<rect width="800" height="600" fill="${SKY}"/><circle cx="670" cy="90" r="38" fill="#f6e3b4"/>`;

const pigeon = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="30" ry="18" fill="${SOFT}"/><circle cx="26" cy="-14" r="11" fill="${SOFT}"/><path d="M36 -14l12 4-12 4z" fill="${A}"/><path d="M-28 -4l-26 12 26 4z" fill="#3f4c55"/><circle cx="29" cy="-16" r="2" fill="#fff"/><path d="M-4 18v12M6 18v12" stroke="${A}" stroke-width="3"/></g>`;

const spikes = (x, y, n, gap = 16, h = 30) => {
  let s = `<rect x="${x}" y="${y}" width="${n * gap}" height="6" fill="${B}"/>`;
  for (let i = 0; i < n; i++) {
    s += `<path d="M${x + i * gap + 2} ${y}L${x + i * gap + gap / 2} ${y - h}L${x + i * gap + gap - 2} ${y}" fill="none" stroke="${SOFT}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  return s;
};

const win = (x, y, w, h, net = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#9fc0d0" stroke="${B}" stroke-width="5"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="${B}" stroke-width="3"/>` +
  (net ? `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="url(#net)" opacity="0.75" stroke="${B}" stroke-width="3"/>` : '');

const netBox = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfd9de"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#net)" opacity="0.85"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${B}" stroke-width="5"/>`;

const ground = `<rect y="540" width="800" height="60" fill="#cfc6b3"/>`;
const files = {};

files['balcony/illustration-1'] = svg(
  `${sky()}<rect x="120" y="60" width="560" height="480" fill="${WALL}"/><rect x="120" y="60" width="560" height="22" fill="${WALL2}"/>${win(170, 110, 110, 120)}${win(520, 110, 110, 120)}<rect x="250" y="302" width="300" height="238" fill="${WALL2}" opacity="0.5"/>${netBox(250, 190, 300, 112)}<rect x="250" y="302" width="300" height="12" fill="${B}"/>${ground}`,
);
files['balcony/illustration-2'] = svg(
  `<rect width="800" height="600" fill="${WALL}"/>${netBox(60, 80, 680, 400)}<rect x="40" y="480" width="720" height="28" fill="${B}"/><circle cx="60" cy="80" r="14" fill="${A}"/><circle cx="740" cy="80" r="14" fill="${A}"/><circle cx="60" cy="480" r="14" fill="${A}"/><circle cx="740" cy="480" r="14" fill="${A}"/><circle cx="400" cy="80" r="10" fill="${A}"/><circle cx="400" cy="480" r="10" fill="${A}"/>`,
);
files['balcony/illustration-3'] = svg(
  `${sky()}<rect x="40" y="320" width="500" height="280" fill="${WALL}"/>${netBox(40, 200, 500, 120)}<rect x="40" y="320" width="500" height="14" fill="${B}"/><rect x="60" y="360" width="140" height="140" fill="#9fc0d0" stroke="${B}" stroke-width="5"/>${pigeon(640, 230, 1.4)}<path d="M600 300L566 258" stroke="${A}" stroke-width="5" stroke-dasharray="10 10" fill="none"/>`,
);
files['window/illustration-1'] = svg(
  `<rect width="800" height="600" fill="${WALL}"/><rect width="800" height="40" fill="${WALL2}"/>${win(220, 100, 360, 380, true)}<rect x="190" y="490" width="420" height="22" fill="${B}"/>`,
);
files['window/illustration-2'] = svg(
  `<rect width="800" height="600" fill="${WALL}"/>${win(130, 90, 300, 340, true)}<rect x="100" y="440" width="360" height="22" fill="${B}"/><rect x="100" y="462" width="360" height="12" fill="${WALL2}"/>${pigeon(600, 420, 1.5)}<rect x="520" y="462" width="200" height="22" fill="${B}"/>`,
);
files['window/illustration-3'] = svg(
  `<rect width="800" height="600" fill="${SKY}"/><rect x="330" y="0" width="140" height="600" fill="${WALL2}" stroke="${B}" stroke-width="4"/><rect x="470" y="150" width="14" height="300" fill="#9fc0d0" stroke="${B}" stroke-width="3"/><rect x="250" y="130" width="14" height="340" fill="url(#net)" stroke="${B}" stroke-width="3"/><rect x="250" y="120" width="90" height="12" fill="${B}"/><rect x="250" y="468" width="90" height="12" fill="${B}"/><path d="M190 300H235" stroke="${A}" stroke-width="6"/><path d="M245 300l-18-12v24z" fill="${A}"/>${pigeon(120, 300, 1.2)}`,
);
files['roof/illustration-1'] = svg(
  `${sky()}<rect x="0" y="360" width="800" height="240" fill="${WALL}"/><rect x="0" y="336" width="800" height="36" fill="${WALL2}"/><rect x="0" y="366" width="800" height="6" fill="${LINE}"/>${spikes(60, 336, 44, 16, 34)}`,
);
files['roof/illustration-2'] = svg(
  `<rect width="800" height="600" fill="${SKY}"/><rect x="0" y="380" width="800" height="220" fill="${WALL2}"/>${spikes(40, 380, 24, 32, 150)}<circle cx="70" cy="383" r="5" fill="${A}"/><circle cx="400" cy="383" r="5" fill="${A}"/><circle cx="730" cy="383" r="5" fill="${A}"/>`,
);
files['roof/illustration-3'] = svg(
  `${sky()}<rect x="0" y="400" width="800" height="200" fill="${WALL}"/><rect x="0" y="380" width="800" height="26" fill="${WALL2}"/>${spikes(40, 380, 20, 16, 30)}<rect x="480" y="230" width="200" height="150" rx="14" fill="#cfd9de" stroke="${B}" stroke-width="5"/><path d="M480 270H680M480 320H680" stroke="${B}" stroke-width="3"/>${spikes(480, 224, 12, 16, 30)}${pigeon(190, 250, 1.1)}`,
);
files['home/hero'] = svg(
  `${sky()}<rect x="110" y="140" width="580" height="400" fill="${WALL}"/><rect x="110" y="134" width="580" height="22" fill="${WALL2}"/>${spikes(110, 134, 36, 16, 30)}${win(150, 190, 100, 110, true)}${win(550, 190, 100, 110, true)}${netBox(280, 250, 240, 100)}<rect x="280" y="350" width="240" height="12" fill="${B}"/>${ground}${pigeon(730, 150, 0.9)}`,
);

for (const [k, v] of Object.entries(files)) writeFileSync(OUT + k + '.svg', v);

writeFileSync(
  'public/favicon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${B}"/><path d="M12 12H52M12 24H52M12 36H52M12 48H52M12 12V52M24 12V52M36 12V52M48 12V52" stroke="${BG}" stroke-width="3" fill="none" opacity="0.9"/><circle cx="32" cy="32" r="11" fill="${A}"/></svg>\n`,
);

writeFileSync(
  OUT + 'home/og.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><defs><pattern id="net" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 0H30M0 0V30" stroke="${BG}" stroke-opacity="0.12" stroke-width="2" fill="none"/></pattern></defs><rect width="1200" height="630" fill="${B}"/><rect width="1200" height="630" fill="url(#net)"/><rect y="560" width="1200" height="70" fill="${A}"/><text x="600" y="290" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="110" font-weight="700" fill="${BG}">شبك حمام الرياض</text><text x="600" y="400" text-anchor="middle" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="46" fill="${BG}">شبك وسلك شوك للبلكونات والنوافذ والأسطح</text></svg>\n`,
);
