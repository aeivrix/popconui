import { $, $$, originals, svg, get, toast, copy, play, reduce, fmt, escapeHTML, compName } from './site.js';
const CDN = 'https://cdn.jsdelivr.net/gh/aeivrix/popconui@1/popconui.css';
const PINNED = { url: 'https://cdn.jsdelivr.net/gh/aeivrix/popconui@1.0.0/popconui.css', sri: 'sha384-meEcKmnwPToqciL/LahlTV7rR9bJ4kmjnkgvmGK+aGc3niFrtjpvoKRpMarEEUoS' };

// ---------- the animation sheet ----------
const D = 700, FRAMES = 21;
let subject = 'bell', raf = 0;
function pose(root, ms) { // freeze an icon at one moment of its hop, moving parts included
  const set = (el, name) => { el.style.animation = `${name} ${D}ms paused`; el.style.animationDelay = `-${Math.min(ms, D - 0.01)}ms`; };
  set(root, 'popcon-hop');
  for (const pc of root.querySelectorAll('.pc')) set(pc, getComputedStyle(pc).getPropertyValue('--pc-anim').trim() || 'popcon-part');
}
const GHOSTS = [168, 210, 385, 546]; // onion skin at the keys: lift, part out, land, part back, settle
const X = (p) => 22 + p * 420;
function drawSubject() {
  const i = { set: 'o', body: originals[subject] };
  $('fig').innerHTML = GHOSTS.map(() => `<span class="popcon ghost">${svg(i, { size: 168, stroke: .8 })}</span>`).join('') + `<span class="popcon main" id="heroIco">${svg(i, { size: 168, stroke: 1.5 })}</span>`;
  $$('#fig .ghost').forEach((g, k) => pose(g, GHOSTS[k]));
  $('sheetName').textContent = subject;
  seek(+$('scrub').value);
}
function seek(ms) {
  pose($('heroIco'), ms);
  $('scrub').value = Math.round(ms);
  $('frameOut').textContent = `Frame ${Math.round(ms / D * FRAMES)} of ${FRAMES}`;
  $('playhead').setAttribute('transform', `translate(${X(ms / D)} 0)`);
}
function run() {
  cancelAnimationFrame(raf);
  const t0 = performance.now();
  const step = (now) => { const ms = Math.min(D, now - t0); seek(ms); if (ms < D) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
}
(function chart() { // sampled from the real keyframes, so it can't drift from the CSS
  const probe = document.createElement('span'); probe.className = 'popcon'; probe.style.cssText = 'position:absolute;visibility:hidden'; document.body.append(probe);
  let h = '', w = '';
  for (let k = 0; k <= 70; k++) {
    pose(probe, k * 10);
    const m = new DOMMatrix(getComputedStyle(probe).transform);
    h += `${k ? 'L' : 'M'}${X(k / 70).toFixed(1)} ${(52 + m.f / 1.75 * 36).toFixed(1)}`;
    w += `${k ? 'L' : 'M'}${X(k / 70).toFixed(1)} ${(52 - (m.a - 1) * 170).toFixed(1)}`;
  }
  probe.remove();
  const keys = [[0, ''], [.24, 'lift 1.75px'], [.4, 'squash 10%'], [.54, ''], [.67, ''], [.79, ''], [.9, ''], [1, 'rest at 0.7s']];
  let s = `<line x1="${X(0)}" y1="52" x2="${X(1)}" y2="52" stroke="var(--rule-2)"/>`;
  s += `<path d="${w}" fill="none" stroke="var(--blue-soft)" stroke-width="1.6" stroke-dasharray="3 3"/><path d="${h}" fill="none" stroke="var(--blue)" stroke-width="1.8" stroke-linejoin="round"/>`;
  s += `<text x="${X(.115)}" y="10" fill="var(--blue)" text-anchor="middle">height</text><text x="${X(.47)}" y="10" fill="#7d98d8" text-anchor="middle">width</text>`;
  for (let f = 0; f <= FRAMES; f++) s += `<line x1="${X(f / FRAMES)}" y1="76" x2="${X(f / FRAMES)}" y2="${f % 3 ? 81 : 84}" stroke="var(--graphite)"/>`;
  s += `<line x1="${X(0)}" y1="76" x2="${X(1)}" y2="76" stroke="var(--graphite)"/>`;
  for (const [p, label] of keys) {
    s += `<circle cx="${X(p)}" cy="76" r="4.2" fill="var(--sheet)" stroke="var(--red)" stroke-width="1.6"/>`;
    if (label) s += `<text x="${X(p)}" y="103" fill="var(--red)" text-anchor="${p === 1 || p === .24 ? 'end' : p === .4 ? 'start' : 'middle'}" dx="${p === .24 ? 4 : p === .4 ? -4 : 0}">${label}</text>`;
  }
  s += `<g id="playhead"><line x1="0" y1="2" x2="0" y2="88" stroke="var(--ink)" stroke-width="1.2"/><circle cx="0" cy="88" r="2.6" fill="var(--ink)"/></g>`;
  $('chart').innerHTML = s;
})();
const SUBJECTS = ['bell', 'heart', 'trash', 'send', 'settings', 'mail', 'eye', 'rocket', 'cloud-upload', 'check'].filter((n) => originals[n]);
$('subjects').insertAdjacentHTML('beforeend', SUBJECTS.map((n) => `<button class="subj" data-s="${n}" aria-pressed="${n === subject}" aria-label="${n}" title="${n}">${svg({ set: 'o', body: originals[n] }, { size: 21 })}</button>`).join(''));
$('subjects').onclick = (e) => {
  const b = e.target.closest('[data-s]'); if (!b) return;
  subject = b.dataset.s; for (const x of $$('.subj')) x.setAttribute('aria-pressed', x === b);
  drawSubject(); run();
};
$('scrub').oninput = () => { cancelAnimationFrame(raf); seek(+$('scrub').value); };
$('playBtn').onclick = run;
$('stageBig').onclick = run;
if (!reduce) $('stageBig').onmouseenter = run;
drawSubject();
if (!reduce) setTimeout(() => { seek(0); run(); }, 500); // the page's one unprompted motion

// ---------- in use ----------
$('tabbar').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; for (const x of $$('#tabbar button')) x.removeAttribute('aria-current'); b.setAttribute('aria-current', 'page'); b.querySelector('.dot')?.remove(); };
$('bell').onclick = () => { $('bell').classList.remove('popcon-loop'); $('bell').querySelector('.num')?.remove(); $('bell').setAttribute('aria-label', 'Notifications'); toast('Opened 3 notifications'); };
$('like').onclick = () => {
  const on = $('like').getAttribute('aria-pressed') !== 'true';
  $('like').setAttribute('aria-pressed', on);
  const ico = $('like').querySelector('.popcon'); ico.innerHTML = svg(get(on ? 'f:heart' : 'o:heart'), { size: 21 }); play(ico);
  $('likeN').textContent = +$('likeN').textContent + (on ? 1 : -1);
};
let exporting = false;
$('export').onclick = () => {
  if (exporting) return; exporting = true;
  const b = $('export'), ico = b.querySelector('.popcon'), label = b.querySelector('span:last-child');
  ico.classList.add('popcon-loop'); label.textContent = 'Exporting…';
  setTimeout(() => {
    ico.classList.remove('popcon-loop'); ico.innerHTML = svg(get('o:check'), { size: 18 }); play(ico);
    b.classList.add('done'); label.textContent = 'Exported';
    setTimeout(() => { b.classList.remove('done'); ico.classList.remove('popcon-play'); ico.innerHTML = svg(get('o:download'), { size: 18 }); label.textContent = 'Export PDF'; exporting = false; }, 2400);
  }, 1400);
};
$('del').onclick = () => toast('Deleted the draft. It’s a demo, so nothing was lost.');

  // ---------- install ----------
  const T = (s) => `<span class="t">${s}</span>`, S = (s) => `<span class="s">${s}</span>`, C = (s) => `<span class="c">${s}</span>`;
  const codes = {
    html: `${C('&lt;!-- once, in &lt;head&gt; --&gt;')}
${T('&lt;link')} rel=${S('"stylesheet"')} href=${S(`"${CDN}"`)}${T('&gt;')}

${C('&lt;!-- any icon, copied from this page --&gt;')}
${T('&lt;a')} href=${S('"/inbox"')}${T('&gt;')}
  ${T('&lt;span')} class=${S('"popcon"')}${T('&gt;')}&lt;svg …&gt;&lt;/svg&gt;${T('&lt;/span&gt;')}
  Inbox
${T('&lt;/a&gt;')}`,
    react: `${C('// npm i popconui')}
${T('import')} ${S("'popconui/popconui.css'")};
${T('import')} { PopconTrash } ${T('from')} ${S("'popconui/react'")};

${T('export function')} DeleteButton() {
  ${T('return')} (
    ${T('&lt;button')} aria-label=${S('"Delete"')}${T('&gt;')}
      ${T('&lt;PopconTrash')} size={20} ${T('/&gt;')}
    ${T('&lt;/button&gt;')}
  );
}`,
    vue: `${C('&lt;!-- npm i popconui --&gt;')}
${T('&lt;script setup&gt;')}
${T('import')} ${S("'popconui/popconui.css'")};
${T('import')} { IconBell } ${T('from')} ${S("'popconui/vue'")};
${T('&lt;/script&gt;')}

${T('&lt;template&gt;')}
  ${T('&lt;RouterLink')} to=${S('"/inbox"')}${T('&gt;')}
    ${T('&lt;IconBell')} :size=${S('"20"')} ${T('/&gt;')} Inbox
  ${T('&lt;/RouterLink&gt;')}
${T('&lt;/template&gt;')}`,
    pin: `${C('&lt;!-- this exact file, checked by the browser --&gt;')}
${T('&lt;link')} rel=${S('"stylesheet"')}
  href=${S(`"${PINNED.url}"`)}
  integrity=${S(`"${PINNED.sri}"`)}
  crossorigin=${S('"anonymous"')}${T('&gt;')}

${C('&lt;!-- @1 gets fixes within version 1; @1.0.0 never changes --&gt;')}`,
  };
  const plain = (k) => { const d = document.createElement('div'); d.innerHTML = codes[k]; return d.textContent; };
  let tab = 'html';
  function showTab(k) { tab = k; $('code').innerHTML = codes[k]; for (const b of $$('#tabs [data-tab]')) b.setAttribute('aria-selected', b.dataset.tab === k); }
  $('tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); };
  $('copyCode').onclick = () => copy(plain(tab), 'Copied the code');
  for (const a of $$('a[data-tab]')) a.addEventListener('click', () => showTab(a.dataset.tab));
  showTab('html');
// ---------- the icons preview ----------
for (const el of $$('[data-t]')) el.innerHTML = svg(get('o:' + el.dataset.t));
// Show more: 20 at a time from the 200 originals, which are already loaded, then hand over to the icons page
const STEP = 20, rest = Object.keys(originals).filter((n) => !$('teaser').querySelector(`[data-t="${n}"]`));
const cell = (n) => `<a class="cell" href="icons.html#icon=o:${n}" aria-label="${n}" title="${n}"><span class="fig2"><span class="popcon">${svg(get('o:' + n))}</span><span class="shadow"></span></span><span class="name">${n}</span></a>`;
$('teaserMore').onclick = () => {
  const next = rest.splice(0, STEP);
  $('teaser').insertAdjacentHTML('beforeend', next.map(cell).join(''));
  if (!rest.length) $('teaserMore').hidden = true;
  else $('teaserMore').textContent = `Show ${Math.min(STEP, rest.length)} more`;
};
$('homeSearch').onsubmit = (e) => { e.preventDefault(); const q = $('hq').value.trim(); location.href = 'icons.html' + (q ? '#q=' + encodeURIComponent(q) : ''); };
