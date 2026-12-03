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

// ---- draw-in: line icons draw themselves; in "...check" icons only the tick does ----
const DRAW_ALL = new Set(['activity', 'activity-heartbeat', 'heartbeat', 'signature', 'scribble', 'wave-sine', 'wave-square', 'wave-saw-tool',
  'route', 'route-2', 'timeline', 'chart-line', 'trending-up', 'trending-down', 'trending-up-2', 'trending-up-3', 'trending-down-2', 'trending-down-3',
  'infinity', 'ripple', 'writing-sign', 'brand-speedtest', 'line', 'line-dashed', 'ecg', 'chart-arrows', 'stairs-up', 'stairs-down']);
const TICK = /^M[\d.]+ [\d.]+l[\d.]+ [\d.]+l[\d.]+ -[\d.]+$/;
function withDraw(name, list) {
  const draw = (n) => [n[0], { class: 'pc pc-draw', pathLength: '1', ...n[1] }];
  if (DRAW_ALL.has(name)) return list.map(draw);
  const last = list.at(-1);
  if (name.split('-').includes('check') && last?.[0] === 'path' && TICK.test(last[1].d)) return [...list.slice(0, -1), draw(last)];
  return list;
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
  const body = toMarkup(set === 't' ? withDraw(name, list) : list);
  icons.push([`${set}:${name}`, name, set, m.category || 'Other', (m.tags ?? []).join(' '), clean(motion ? `<g class="pc pc-${motion}">${body}</g>` : body)]);
}

mkdirSync('dist', { recursive: true });
writeFileSync('dist/icons.json', JSON.stringify({ tabler: TABLER, count: icons.length, sets: { o: 'popcon', t: 'Tabler outline', f: 'Tabler filled' }, icons }));
writeFileSync('THIRD_PARTY_LICENSES', `popconui includes Tabler Icons ${TABLER} (https://tabler.io/icons), used under the MIT licence below.\n\n${readFileSync(join(pkg, 'LICENSE'), 'utf8')}`);
// ---- framework components: one named export per icon, tree-shakeable ----
const pascal = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
export const componentName = (id) => { const [set, name] = id.split(':'); return (set === 'o' ? 'Popcon' : 'Icon') + pascal(name) + (set === 'f' ? 'Filled' : ''); };
const names = icons.map((i) => componentName(i[0]));
if (new Set(names).size !== names.length) throw new Error('component names collide');
const rows = icons.map((i, k) => `export const ${names[k]} = /*#__PURE__*/ make('${names[k]}', '${i[5]}', ${i[2] === 'f'});`).join('\n');
const head = `// popconui: generated by build/build.mjs. MIT; includes Tabler Icons (MIT). Needs popconui.css on the page.\n`;
const attrs = (f) => f ? `fill: 'currentColor', stroke: 'none'` : `fill: 'none', stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round'`;
writeFileSync('dist/react.js', `${head}import { createElement as h, forwardRef } from 'react';
const make = (name, body, filled) => {
  const C = forwardRef(({ size = 24, stroke = 1.75, className, ...rest }, ref) =>
    h('span', { ref, className: className ? 'popcon ' + className : 'popcon', ...rest },
      h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false,
        ...(filled ? { ${attrs(true)} } : { ${attrs(false)} }), dangerouslySetInnerHTML: { __html: body } })));
  C.displayName = name;
  return C;
};
${rows}
`);
writeFileSync('dist/vue.js', `${head}import { h } from 'vue';
const make = (name, body, filled) => {
  const C = (props) => { // Vue passes class, style and listeners through to the span
    const size = props.size ?? 24, stroke = props.stroke ?? 1.75;
    return h('span', { class: 'popcon' },
      [h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false',
        ...(filled ? { fill: 'currentColor', stroke: 'none' } : { fill: 'none', stroke: 'currentColor', 'stroke-width': stroke, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), innerHTML: body })]);
  };
  C.props = ['size', 'stroke'];
  C.displayName = name;
  return C;
};
${rows}
`);
const decl = names.map((n) => `export declare const ${n}: PopconIcon;`).join('\n');
writeFileSync('dist/react.d.ts', `import type { ForwardRefExoticComponent, HTMLAttributes, RefAttributes } from 'react';
export type PopconIconProps = HTMLAttributes<HTMLSpanElement> & { size?: number | string; stroke?: number | string };
export type PopconIcon = ForwardRefExoticComponent<PopconIconProps & RefAttributes<HTMLSpanElement>>;
${decl}
`);
writeFileSync('dist/vue.d.ts', `import type { FunctionalComponent } from 'vue';
export type PopconIcon = FunctionalComponent<{ size?: number | string; stroke?: number | string }>;
${decl}
`);

const moving = icons.filter((i) => i[5].includes('class="pc')).length;
console.log(`wrote dist/icons.json: ${icons.length} icons (${icons.filter((i) => i[2] === 'o').length} popcon, ${icons.filter((i) => i[2] === 't').length} outline, ${icons.filter((i) => i[2] === 'f').length} filled), ${moving} with a part motion`);
