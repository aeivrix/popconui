// shared by both pages: icon rendering, toasts, copying, the nav
import { icons as originals } from './icons.js';
export { originals };
export const $ = (id) => document.getElementById(id);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const fmt = (n) => n.toLocaleString('en-US');
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// the two set icons the page needs before dist/icons.json arrives; the rest of the chrome uses the originals
export const early = {
  't:brand-github': { set: 't', body: '<path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5"/>' },
  'f:heart': { set: 'f', body: '<g class="pc pc-beat"><path d="M6.979 3.074a6 6 0 0 1 4.988 1.425l.037 .033l.034 -.03a6 6 0 0 1 4.733 -1.44l.246 .036a6 6 0 0 1 3.364 10.008l-.18 .185l-.048 .041l-7.45 7.379a1 1 0 0 1 -1.313 .082l-.094 -.082l-7.493 -7.422a6 6 0 0 1 3.176 -10.215z"/></g>' },
};
export const get = (id) => early[id] || { set: 'o', body: originals[id.slice(2)] };

export function svg(i, { size = 24, stroke = 1.75 } = {}) {
  const paint = i.set === 'f' ? 'fill="currentColor" stroke="none"' : `fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" ${paint} aria-hidden="true" focusable="false">${i.body}</svg>`;
}
for (const el of $$('[data-i]')) el.innerHTML = svg(get(el.dataset.i), { size: 18 });
// the mark: the bouncing ball, every animator's first exercise
$('mark').innerHTML = svg({ set: 'o', body: '<circle cx="4.5" cy="15.5" r="1.6" fill="currentColor" stroke="none" opacity=".3"/><circle cx="9" cy="9.5" r="2.2" fill="currentColor" stroke="none" opacity=".55"/><circle class="pc pc-up" cx="15.5" cy="7.5" r="3.6" fill="currentColor" stroke="none"/><path d="M2.5 21h19" stroke-width="2.2"/>' }, { size: 22 });
$('toastIco').innerHTML = svg(get('o:check'), { size: 18 });

// ---------- helpers ----------
let toastTimer;
export function toast(msg) { $('toastMsg').textContent = msg; $('toast').classList.add('on'); play($('toastIco')); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 1900); }
export async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast('Couldn’t reach the clipboard. Select the text and copy it by hand.'); }
}
export const play = (el) => { el.classList.remove('popcon-play'); void el.offsetWidth; el.classList.add('popcon-play'); };
export const escapeHTML = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pascal = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
export const compName = (i) => (i.set === 'o' ? 'Popcon' : 'Icon') + pascal(i.name) + (i.set === 'f' ? 'Filled' : ''); // same rule as build/build.mjs

fetch('https://api.github.com/repos/aeivrix/popconui').then((r) => r.ok && r.json()).then((d) => { if (d) $('stars').textContent = fmt(d.stargazers_count); }).catch(() => {});

document.addEventListener('click', (e) => { if (e.target.closest('[data-copy=npm]')) copy('npm i popconui', 'Copied npm i popconui'); });
