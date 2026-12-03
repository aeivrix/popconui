// popconui icons: the inner markup of a 24×24 outline SVG, drawn with a 1.75 stroke.
// Elements with class "pc pc-*" are the parts that move on their own (see popconui.css).
// Wrap with icon(name) below, or copy finished SVGs from https://aeivrix.github.io/popconui

export const icons = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
  folder: '<path d="M3.5 18V6.5a1 1 0 0 1 1-1h4.3l2 2h7.7a1 1 0 0 1 1 1V10"/><path class="pc pc-open" d="M3.5 19h15.3l2.2-8.5H5.7z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path class="pc pc-flap" d="m3.8 6.2 8.2 6.3 8.2-6.3"/>',
  bell: '<g class="pc pc-swing"><path d="M12 4v1.5"/><path d="M6.5 16.5v-5a5.5 5.5 0 0 1 11 0v5l1.5 1.5H5z"/><path d="M10.2 20.5a2 2 0 0 0 3.6 0"/></g>',
  heart: '<path class="pc pc-beat" d="M12 19.5s-7.5-4.4-7.5-9.7A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5c0 5.3-7.5 9.7-7.5 9.7z"/>',
  star: '<path class="pc pc-spin" d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z"/>',
  sparkle: '<path class="pc pc-spin" d="M12 4Q13 11 20 12 13 13 12 20 11 13 4 12 11 11 12 4z"/>',
  bolt: '<path class="pc pc-beat" d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  search: '<g class="pc pc-look"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m14.5 14.5 5 5"/></g>',
  settings: '<path class="pc pc-spin" d="M10.45 5.79L10.65 3.51L13.35 3.51L13.55 5.79L15.3 6.51L17.05 5.04L18.96 6.95L17.49 8.7L18.21 10.45L20.49 10.65L20.49 13.35L18.21 13.55L17.49 15.3L18.96 17.05L17.05 18.96L15.3 17.49L13.55 18.21L13.35 20.49L10.65 20.49L10.45 18.21L8.7 17.49L6.95 18.96L5.04 17.05L6.51 15.3L5.79 13.55L3.51 13.35L3.51 10.65L5.79 10.45L6.51 8.7L5.04 6.95L6.95 5.04L8.7 6.51z"/><circle cx="12" cy="12" r="2.5"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path class="pc pc-spin" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon: '<path class="pc pc-sway" d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>',
  cloud: '<path d="M7 18.5a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9.3a4.6 4.6 0 0 1 0 9.2z"/>',
  trash: '<path d="M6 8.5h12l-.9 11a1 1 0 0 1-1 .9H7.9a1 1 0 0 1-1-.9z"/><path d="M10 12v5M14 12v5"/><g class="pc pc-lift"><path d="M4.5 6.5h15"/><path d="M9.5 6.5V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8v1.7"/></g>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path class="pc pc-up" d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2"/>',
  send: '<g class="pc pc-fly"><path d="M20.5 3.5 3.5 10.5l7 3 3 7z"/><path d="m20.5 3.5-10 10"/></g>',
  'arrow-right': '<g class="pc pc-right"><path d="M4.5 12h15"/><path d="m13.5 6 6 6-6 6"/></g>',
  download: '<g class="pc pc-down"><path d="M12 3.5v11"/><path d="m7.5 10 4.5 4.5 4.5-4.5"/></g><path d="M4.5 16v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/>',
  upload: '<g class="pc pc-up"><path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/></g><path d="M4.5 16v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/>',
  user: '<circle class="pc pc-up" cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  chat: '<g class="pc pc-sway"><path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/></g>',
  bookmark: '<path d="M6.5 4.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16L12 16.5l-5.5 4z"/>',
  eye: '<g class="pc pc-blink"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></g>',
  check: '<circle cx="12" cy="12" r="8.5"/><path class="pc pc-draw" pathLength="1" d="m8.2 12.3 2.6 2.6 5-5.5"/>',
  plus: '<path class="pc pc-spin" d="M12 5v14M5 12h14"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path class="pc pc-back" d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  coffee: '<path d="M5 10.5h11V15a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 12h1.5a2.5 2.5 0 0 1 0 5H15.5"/><path class="pc pc-up" d="M8.5 3.5c-.8 1 .8 2 0 3M12.5 3.5c-.8 1 .8 2 0 3"/>',
  music: '<g class="pc pc-sway"><path d="M9 18V5.5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></g>',
  pen: '<g class="pc pc-sway"><path d="M15.5 4.5l4 4L9 19H5v-4z"/><path d="m13.5 6.5 4 4"/></g>',
  code: '<path class="pc pc-left" d="M8.5 7 3.5 12l5 5"/><path class="pc pc-right" d="m15.5 7 5 5-5 5"/><path d="m13.5 5-3 14"/>',
  camera: '<path d="M4 7.5h3.5L9 5h6l1.5 2.5H20a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z"/><circle class="pc pc-beat" cx="12" cy="13" r="3.5"/>',
  pin: '<g class="pc pc-up"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></g>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path class="pc pc-blink" d="M9 9.5v1.2M15 9.5v1.2"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/>',
};

export function icon(name, { size = 24, stroke = 1.75 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}
