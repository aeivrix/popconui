import { $, $$, originals, svg, get, toast, copy, play, reduce, fmt, escapeHTML, compName } from './site.js';

// ---------- catalogue ----------
let all = [], view = [], shown = 0, sel = -1, picking = false;
const PAGE = 120, byId = new Map();
const bag = new Set(JSON.parse(localStorage.getItem('popcon-set') || '[]'));
const state = { q: '', set: '', cat: '', moving: false };
$('grid').innerHTML = Array.from({ length: 48 }, () => '<div class="skel"></div>').join('');

function load(data) {
  all = data.icons.map(([id, name, set, cat, tags, body]) => ({ id, name, set, cat, tags, body, moves: body.includes('class="pc') }));
  for (const i of all) byId.set(i.id, i);
  for (const el of $$('.total')) el.textContent = fmt(all.length);
  $('q').placeholder = `Search ${fmt(all.length)} icons`;
  const cats = [...new Set(all.map((i) => i.cat))].sort((a, b) => a.localeCompare(b));
  $('cat').insertAdjacentHTML('beforeend', cats.map((c) => `<option>${escapeHTML(c)}</option>`).join(''));
  for (const id of bag) if (!byId.has(id)) bag.delete(id);
  const id = new URLSearchParams(location.hash.slice(1)).get('icon');
  readURL(); filter(); renderTray();
  if (id && byId.has(id)) {
    let k = view.findIndex((x) => x.id === id);
    if (k < 0) { state.q = byId.get(id).name; $('q').value = state.q; filter(); k = view.findIndex((x) => x.id === id); }
    open(k);
  }
}
fetch('dist/icons.json').then((r) => { if (!r.ok) throw 0; return r.json(); }).then(load).catch(() => {
  load({ icons: Object.entries(originals).map(([n, b]) => [`o:${n}`, n, 'o', 'Originals', '', b]) });
  $('status').textContent = 'Only the 200 originals loaded. Reload the page to get the full set.';
});

function score(i, q, words) {
  if (!q) return 1;
  if (i.name === q) return 100;
  if (i.name.startsWith(q)) return 80 - i.name.length / 100;
  if (i.name.includes(q)) return 60;
  const hay = i.name + ' ' + i.tags + ' ' + i.cat.toLowerCase();
  return words.every((w) => hay.includes(w)) ? 30 : 0;
}
function filter() {
  const q = state.q.trim().toLowerCase(), words = q.split(/[\s-]+/).filter(Boolean);
  const scored = [];
  for (const i of all) {
    if (state.set && i.set !== state.set) continue;
    if (state.cat && i.cat !== state.cat) continue;
    if (state.moving && !i.moves) continue;
    const s = score(i, q, words); if (s) scored.push([s, i]);
  }
  if (q) scored.sort((a, b) => b[0] - a[0]);
  view = scored.map((x) => x[1]);
  if (sel >= 0) closeInspector(true);
  shown = 0; $('grid').innerHTML = ''; more();
  $('clear').hidden = !q;
  $('status').innerHTML = view.length ? `<b>${fmt(view.length)}</b> ${view.length === 1 ? 'icon' : 'icons'}${q ? ` for “${escapeHTML(state.q.trim())}”` : ''}` : 'No icons';
  if (!view.length) $('grid').innerHTML = `<div class="empty"><b>Nothing matches${q ? ` “${escapeHTML(state.q.trim())}”` : ''}.</b>Try a shorter word, or clear the filters.<br><button class="btn line" id="reset">Clear filters</button></div>`;
  $('reset')?.addEventListener('click', reset);
  writeURL();
}
const tickSVG = svg(get('o:check'), { size: 20 });
function cellHTML(i, k) {
  const inBag = bag.has(i.id);
  return `<button class="cell${inBag ? ' in' : ''}" data-k="${k}"${picking ? ` aria-pressed="${inBag}"` : ''} aria-label="${i.name}${i.set === 'f' ? ', filled' : ''}" title="${i.name}"><span class="tick popcon">${tickSVG}</span><span class="fig2"><span class="popcon">${svg(i)}</span><span class="shadow"></span></span><span class="name">${i.name}</span></button>`;
}
function more() {
  $('grid').insertAdjacentHTML('beforeend', view.slice(shown, shown + PAGE).map((i, n) => cellHTML(i, shown + n)).join(''));
  shown = Math.min(view.length, shown + PAGE);
  $('moreBtn').hidden = shown >= view.length;
  const left = view.length - shown;
  $('moreBtn').textContent = `Show ${fmt(Math.min(PAGE, left))} more (${fmt(left)} left)`;
}
$('moreBtn').onclick = more;

let qTimer;
$('q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = $('q').value; filter(); }, 90); });
$('clear').onclick = () => { $('q').value = ''; state.q = ''; filter(); $('q').focus(); };
$('sets').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; state.set = b.dataset.set; for (const x of $('sets').children) x.setAttribute('aria-pressed', x === b); filter(); };
$('cat').onchange = () => { state.cat = $('cat').value; filter(); };
$('moving').onchange = () => { state.moving = $('moving').checked; filter(); };
function reset() { state.q = ''; state.set = ''; state.cat = ''; state.moving = false; $('q').value = ''; $('cat').value = ''; $('moving').checked = false; for (const x of $('sets').children) x.setAttribute('aria-pressed', x.dataset.set === ''); filter(); }
for (const k of ['size', 'stroke']) $(k).oninput = () => {
  document.documentElement.style.setProperty('--' + k, $(k).value + (k === 'size' ? 'px' : ''));
  $(k + 'Out').textContent = $(k).value; if (sel >= 0) fillInspector();
};
function writeURL() {
  const p = new URLSearchParams();
  if (state.q.trim()) p.set('q', state.q.trim()); if (state.set) p.set('set', state.set); if (state.cat) p.set('cat', state.cat);
  if (sel >= 0 && view[sel]) p.set('icon', view[sel].id);
  history.replaceState(null, '', p.toString() ? '#' + p : location.pathname);
}
function readURL() {
  const p = new URLSearchParams(location.hash.slice(1));
  state.q = p.get('q') || ''; state.set = p.get('set') || ''; state.cat = p.get('cat') || '';
  $('q').value = state.q; $('cat').value = state.cat;
  for (const x of $('sets').children) x.setAttribute('aria-pressed', x.dataset.set === state.set);
}

// ---------- picking a set ----------
function setPicking(on) {
  picking = on; $('pick').setAttribute('aria-pressed', on);
  $('pick').lastChild.textContent = on ? 'Done picking' : 'Pick several';
  for (const c of $$('#grid .cell')) on ? c.setAttribute('aria-pressed', c.classList.contains('in')) : c.removeAttribute('aria-pressed');
  if (on && sel >= 0) closeInspector();
  renderTray();
}
function toggleBag(i, cell) {
  bag.has(i.id) ? bag.delete(i.id) : bag.add(i.id);
  localStorage.setItem('popcon-set', JSON.stringify([...bag]));
  const c = cell || $('grid').querySelector(`.cell[data-k="${view.indexOf(i)}"]`);
  if (c) { c.classList.toggle('in', bag.has(i.id)); if (picking) c.setAttribute('aria-pressed', bag.has(i.id)); if (bag.has(i.id)) play(c.querySelector('.tick')); }
  renderTray();
}
function renderTray() {
  const ids = [...bag].filter((id) => byId.has(id)), n = ids.length;
  $('tray').classList.toggle('on', n > 0 || picking);
  $('toast').classList.toggle('lift', n > 0 || picking);
  $('trayCount').textContent = n ? `${n} ${n === 1 ? 'icon' : 'icons'} in your set` : 'Click icons to add them';
  $('trayStrip').innerHTML = ids.slice(-40).reverse().map((id) => `<button data-id="${id}" aria-label="Remove ${byId.get(id).name}" title="Remove ${byId.get(id).name}">${svg(byId.get(id), { size: 18 })}</button>`).join('');
  for (const b of [$('trayZip'), $('trayReact'), $('trayClear')]) b.disabled = !n;
  if (sel >= 0) { const on = bag.has(view[sel].id); $('addSet').setAttribute('aria-pressed', on); $('addSet').lastChild.textContent = on ? 'In your set' : 'Add to set'; }
}
$('pick').onclick = () => setPicking(!picking);
$('trayStrip').onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) toggleBag(byId.get(b.dataset.id)); };
$('trayClear').onclick = () => { const n = bag.size; for (const id of [...bag]) toggleBag(byId.get(id)); toast(`Cleared ${n} ${n === 1 ? 'icon' : 'icons'} from your set`); };
$('trayReact').onclick = () => { const names = [...bag].map((id) => compName(byId.get(id))); copy(`import { ${names.join(', ')} } from 'popconui/react';`, `Copied the import for ${names.length} icons`); };
// a .zip with no compression: the icons, the stylesheet and both licences
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), out = [], dir = []; let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = enc.encode(f.text), c = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(12, 0x21, true);
    lh.setUint32(14, c, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(14, 0x21, true);
    ch.setUint32(16, c, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
    out.push(lh, name, data); dir.push(ch, name); off += 30 + name.length + data.length;
  }
  const size = dir.reduce((s, p) => s + p.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
  return new Blob([...out, ...dir, end], { type: 'application/zip' });
}
const fileName = (i) => `${i.name}${i.set === 'f' ? '-filled' : i.set === 'o' ? '-popcon' : ''}.svg`;
const opts = () => ({ size: +$('size').value, stroke: +$('stroke').value });
function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
$('trayZip').onclick = async () => {
  const pick = [...bag].map((id) => byId.get(id));
  const text = (u) => fetch(u).then((r) => (r.ok ? r.text() : ''), () => '');
  const [css, lic, third] = await Promise.all([text('popconui.css'), text('LICENSE'), text('THIRD_PARTY_LICENSES')]);
  const files = pick.map((i) => ({ name: 'popconui-set/' + fileName(i), text: svg(i, opts()) }));
  files.push({ name: 'popconui-set/popconui.css', text: css }, { name: 'popconui-set/LICENSE', text: lic }, { name: 'popconui-set/THIRD_PARTY_LICENSES', text: third });
  save(zip(files), 'popconui-set.zip');
  toast(`Downloaded ${pick.length} ${pick.length === 1 ? 'icon' : 'icons'} as popconui-set.zip`);
};

// ---------- inspector ----------
const html = (i) => `<span class="popcon">${svg(i, opts())}</span>`;
const jsx = (i) => html(i).replace(/class=/g, 'className=').replace(/([a-z]+)-([a-z])([a-z]*)=/g, (m, a, b, c) => (a === 'aria' ? m : `${a}${b.toUpperCase()}${c}=`));
const react = (i) => `import { ${compName(i)} } from 'popconui/react';\n\n<${compName(i)} size={${opts().size}} />`;
const codeOf = { html, jsx, react, svg: (i) => svg(i, opts()) };
const codeName = { html: 'HTML', jsx: 'JSX', react: 'React', svg: 'SVG' };
const setName = { o: 'Original', t: 'Tabler outline', f: 'Tabler filled' };
const verbs = { up: 'bobs', down: 'drops', left: 'slides', right: 'slides', fly: 'takes off', back: 'shifts', sw: 'spreads', look: 'looks around', swing: 'swings', sway: 'sways', lift: 'lifts', open: 'opens', flap: 'opens', beat: 'beats', blink: 'blinks', spin: 'spins', draw: 'draws in', slide: 'slides', shake: 'shakes', tilt: 'tilts', tick: 'ticks', wave: 'waves', roll: 'turns', flip: 'turns a page' };
const motionName = (i) => [...new Set([...i.body.matchAll(/pc-(\w+)/g)].map((m) => verbs[m[1]]))].join(', ');
let mode = 'loop', codeKind = 'html';
function open(k) {
  if (k < 0 || k >= view.length) return;
  while (k >= shown) more();
  $('grid').querySelector('.cell.open')?.classList.remove('open');
  sel = k; $('grid').querySelector(`.cell[data-k="${k}"]`)?.classList.add('open');
  fillInspector(); renderTray();
  $('inspector').classList.add('on'); $('inspector').setAttribute('aria-hidden', 'false'); $('scrim').classList.add('on');
  writeURL();
}
function fillInspector() {
  const i = view[sel];
  $('stageIco').innerHTML = svg(i); $('stageIco').className = 'popcon' + (mode === 'loop' && !reduce ? ' popcon-loop' : '');
  if (mode === 'once') play($('stageIco'));
  $('insName').textContent = i.name;
  $('crumb').textContent = `${fmt(sel + 1)} of ${fmt(view.length)}`;
  $('insSub').innerHTML = `${setName[i.set]}, ${escapeHTML(i.cat)}. ${i.moves ? `<span class="mv">Hops and ${motionName(i)}.</span>` : 'Hops.'}`;
  showCode();
  $('insSize').textContent = `${opts().size}px${i.set === 'f' ? '' : `, stroke ${opts().stroke}`}`;
  const tags = i.tags.split(' ').filter(Boolean).slice(0, 14);
  $('insTags').innerHTML = tags.length ? 'Related: ' + tags.map((t) => `<button data-tag="${escapeHTML(t)}">${escapeHTML(t)}</button>`).join('') : '';
  $('insLicense').textContent = i.set === 'o' ? 'MIT, drawn for popconui' : 'MIT, from Tabler Icons';
}
function showCode() { const i = view[sel]; if (!i) return; $('codeLabel').textContent = codeName[codeKind]; $('insCode').textContent = codeOf[codeKind](i); }
function closeInspector(quiet) {
  $('inspector').classList.remove('on'); $('inspector').setAttribute('aria-hidden', 'true'); $('scrim').classList.remove('on');
  const cell = $('grid').querySelector('.cell.open'); cell?.classList.remove('open');
  sel = -1; if (!quiet) { writeURL(); cell?.focus({ preventScroll: true }); }
}
$('grid').addEventListener('click', (e) => {
  const c = e.target.closest('.cell'); if (!c) return;
  if (picking) toggleBag(view[+c.dataset.k], c); else open(+c.dataset.k);
});
$('closeIns').onclick = () => closeInspector(); $('scrim').onclick = () => closeInspector();
$('prev').onclick = () => open(sel - 1); $('next').onclick = () => open(sel + 1);
$('addSet').onclick = () => toggleBag(view[sel]);
$('insTags').onclick = (e) => { const t = e.target.closest('[data-tag]'); if (!t) return; $('q').value = state.q = t.dataset.tag; closeInspector(true); filter(); $('icons').scrollIntoView(); };
for (const b of $$('[data-mode]')) b.onclick = () => { mode = b.dataset.mode; for (const x of $$('[data-mode]')) x.setAttribute('aria-pressed', x === b); fillInspector(); };
for (const b of $$('[data-bg]')) b.onclick = () => { $('stage').classList.toggle('dark', b.dataset.bg === 'dark'); for (const x of $$('[data-bg]')) x.setAttribute('aria-pressed', x === b); };
$('stage').addEventListener('click', (e) => { if (!e.target.closest('.mini-seg')) play($('stageIco')); });
$('dl').onclick = () => { const i = view[sel]; save(new Blob([svg(i, opts())], { type: 'image/svg+xml' }), fileName(i)); toast(`Downloaded ${fileName(i)}`); };
addEventListener('keydown', (e) => {
  const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === '/' && !typing) { e.preventDefault(); $('q').focus(); $('q').select(); }
  else if (e.key === 'Escape') { if (sel >= 0) closeInspector(); else if (picking) setPicking(false); else if (document.activeElement === $('q')) $('q').blur(); }
  else if (sel >= 0 && !typing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); open(sel + (e.key === 'ArrowRight' ? 1 : -1)); }
});

// ---------- copy buttons ----------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const kind = b.dataset.copy;
  const i = view[sel]; if (!i) return;
  if (kind === 'url') return copy(location.href, 'Copied a link to this icon');
  codeKind = kind; showCode();
  copy(codeOf[kind](i), `Copied ${i.name} as ${kind === 'react' ? 'a React import' : codeName[kind]}`);
});