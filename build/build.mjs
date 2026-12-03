// Builds dist/icons.json: popconui's own icons plus Tabler Icons (MIT), every one checked
// against an allow-list so the published SVG can only ever contain plain shapes.
//   node build/build.mjs          build
//   node build/build.mjs --check  run the sanitizer self-test
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { groups } from '../icons.js';

const TABLER = '3.55.0';

// ---- safety: only these elements and attributes, only plain values ----
const ELEMENTS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'g']);
const ATTRS = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'points',
  'transform', 'class', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'pathLength']);
const VALUE = /^[a-zA-Z0-9 .,\-()#%]*$/; // no quotes, angle brackets, colons, ampersands or semicolons
const TOKEN = /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z-]+="[^"]*")*)\s*(\/?)>/y;

export function clean(markup) {
  const stack = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < markup.length) {
    const start = TOKEN.lastIndex;
    const m = TOKEN.exec(markup);
    if (!m) throw new Error(`unexpected text at ${start}: ${markup.slice(start, start + 30)}`);
    const [, closing, el, attrs, selfClosing] = m;
    if (!ELEMENTS.has(el)) throw new Error(`element not allowed: ${el}`);
    for (const [, name, value] of attrs.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
      if (!ATTRS.has(name)) throw new Error(`attribute not allowed: ${name}`);
      if (!VALUE.test(value) || /url|javascript|expression/i.test(value)) throw new Error(`value not allowed: ${name}="${value}"`);
    }
    if (closing) { if (stack.pop() !== el) throw new Error(`mismatched </${el}>`); }
    else if (!selfClosing) stack.push(el);
  }
  if (stack.length) throw new Error(`unclosed <${stack.at(-1)}>`);
  return markup;
}

if (process.argv.includes('--check')) {
  const bad = ['<script>alert(1)</script>', '<path d="M0 0" onload="x()"/>', '<image href="x.png"/>', '<path d="M0 0" fill="url(#a)"/>',
    '<a href="javascript:x"><path d="M0"/></a>', '<path d="M0 0"/>text', '<g><path d="M0"/>', '<path style="x:y"/>', '<use href="#a"/>',
    '<path d="M0 0" fill="javascript(1)"/>', '<foreignObject></foreignObject>'];
  for (const b of bad) { let threw = false; try { clean(b); } catch { threw = true; } console.assert(threw, 'should reject: ' + b); if (!threw) process.exit(1); }
  for (const set of Object.values(groups)) for (const m of Object.values(set)) clean(m);
  console.log(`sanitizer ok: ${bad.length} bad inputs rejected, all originals pass`);
  process.exit(0);
}

// ---- a motion for Tabler icons, guessed from the name ----
const SPIN = new Set(['settings', 'loader', 'loader-2', 'loader-3', 'refresh', 'reload', 'rotate', 'rotate-2', 'rotate-clockwise', 'rotate-clockwise-2',
  'sun', 'star', 'snowflake', 'atom', 'atom-2', 'fan', 'propeller', 'windmill', 'asterisk', 'hurricane', 'plus', 'x', 'circle-plus', 'circle-x', 'square-plus', 'sparkles', 'cog']);
function motionFor(name) {
  const t = name.split('-');
  if (t[0] === 'brand') return '';
  if (['arrow', 'arrows', 'chevron', 'chevrons', 'caret', 'arrow-big', 'arrow-narrow', 'arrow-bar'].includes(t[0]) || name.startsWith('arrow')) {
    const has = (d) => t.includes(d);
    if (has('up') && has('right')) return 'fly';
    if (has('up') && has('left')) return 'back';
    if (has('down') && has('left')) return 'sw';
    for (const d of ['up', 'down', 'left', 'right']) if (has(d)) return d;
    return '';
  }
  if (SPIN.has(name) || ['settings', 'loader', 'refresh', 'rotate', 'sun', 'snowflake'].includes(t[0]) && !t.includes('off')) return 'spin';
  const first = { bell: 'swing', heart: 'beat', search: 'look', zoom: 'look', eye: 'blink', send: 'fly', upload: 'up', download: 'down',
    rocket: 'up', plane: 'fly', bug: 'shake', alert: 'shake', phone: 'shake', vibrate: 'shake', music: 'sway', moon: 'sway', feather: 'sway',
    leaf: 'sway', plant: 'sway', tree: 'sway', trees: 'sway', flower: 'sway', flag: 'wave', key: 'tilt', tag: 'tilt', tags: 'tilt',
    thumb: 'sway', trash: 'tilt', mail: 'tilt', gift: 'up', logout: 'right', login: 'right', mood: 'beat', bolt: 'beat', flame: 'sway', globe: 'roll', world: 'roll' }[t[0]];
  if (first) return first;
  if (name === 'cloud-upload') return 'up';
  if (name === 'cloud-download') return 'down';
  if (/^player-(play|skip-forward|track-next)/.test(name)) return 'right';
  if (/^player-(skip-back|track-prev)/.test(name)) return 'left';
  return '';
}

// ---- build ----
const dir = mkdtempSync(join(tmpdir(), 'tabler-'));
const tgz = execFileSync('npm', ['pack', `@tabler/icons@${TABLER}`, '--silent'], { cwd: dir, encoding: 'utf8' }).trim();
execFileSync('tar', ['xzf', tgz], { cwd: dir });
const pkg = join(dir, 'package');
const meta = JSON.parse(readFileSync(join(pkg, 'icons.json')));
const nodes = { t: JSON.parse(readFileSync(join(pkg, 'tabler-nodes-outline.json'))), f: JSON.parse(readFileSync(join(pkg, 'tabler-nodes-filled.json'))) };

const toMarkup = (list) => list.map(([el, a]) => `<${el} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
const icons = [];
for (const [group, set] of Object.entries(groups)) for (const [name, markup] of Object.entries(set)) {
  const tags = [group.toLowerCase(), ...(meta[name]?.tags ?? [])];
  icons.push([`o:${name}`, name, 'o', group, [...new Set(tags)].join(' '), clean(markup)]);
}
for (const set of ['t', 'f']) for (const [name, list] of Object.entries(nodes[set])) {
  const m = meta[name] ?? {};
  const motion = motionFor(name);
  const body = toMarkup(list);
  icons.push([`${set}:${name}`, name, set, m.category || 'Other', (m.tags ?? []).join(' '), clean(motion ? `<g class="pc pc-${motion}">${body}</g>` : body)]);
}

mkdirSync('dist', { recursive: true });
writeFileSync('dist/icons.json', JSON.stringify({ tabler: TABLER, count: icons.length, sets: { o: 'popcon', t: 'Tabler outline', f: 'Tabler filled' }, icons }));
writeFileSync('THIRD_PARTY_LICENSES', `popconui includes Tabler Icons ${TABLER} (https://tabler.io/icons), used under the MIT licence below.\n\n${readFileSync(join(pkg, 'LICENSE'), 'utf8')}`);
const moving = icons.filter((i) => i[5].includes('class="pc')).length;
console.log(`wrote dist/icons.json: ${icons.length} icons (${icons.filter((i) => i[2] === 'o').length} popcon, ${icons.filter((i) => i[2] === 't').length} outline, ${icons.filter((i) => i[2] === 'f').length} filled), ${moving} with a part motion`);
