# popconui

Micro-interactions for next-gen UI: 7,098 free icons that hop, swing and settle when people
hover, tap or tab to them. One CSS file, no JavaScript, MIT licence.

Browse and copy them at **https://aeivrix.github.io/popconui**.

Each icon jumps, lands with a squash that ripples through it, then settles (0.7s). About 1,100
also have a part with its own motion: bells swing, arrows slide, gears turn, ticks draw themselves in.
On the site you can scrub through the hop frame by frame, and pick several icons to download as a .zip.

## Use

1. Add the stylesheet once:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/aeivrix/popconui@1/popconui.css">
   ```

   For an exact version the browser checks, pin it:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/aeivrix/popconui@1.0.0/popconui.css"
     integrity="sha384-meEcKmnwPToqciL/LahlTV7rR9bJ4kmjnkgvmGK+aGc3niFrtjpvoKRpMarEEUoS" crossorigin="anonymous">
   ```

2. Copy an icon from the site (HTML or JSX). It comes wrapped in `<span class="popcon">`.
   Put it inside a link or button:

   ```html
   <a href="/inbox">
     <span class="popcon"><svg …></svg></span>
     Inbox
   </a>
   ```

### React and Vue

```bash
npm i popconui
```

```jsx
import 'popconui/popconui.css';
import { IconBell, IconHeartFilled, PopconTrash } from 'popconui/react'; // or 'popconui/vue'

<button aria-label="Delete"><PopconTrash size={20} /></button>
```

Tabler icons are `Icon<Name>` (filled ones end in `Filled`) and the originals are `Popcon<Name>`.
Every icon is its own export, so your bundle only gets the ones you import. Types are included.

### Options

| | |
|---|---|
| `data-popcon-trigger` | Plays the icon on hover of any other element, like a card or row. |
| `.popcon-play` | Add from code to play once. |
| `.popcon-loop` | Repeats with a pause, for things that need attention. |
| `--popcon-lift` | Scales the jump (`1` = 1.75px; `3` suits 64px icons). |
| `--popcon-speed` | Length of one play (default `0.7s`). |

Icons read best from 16px to 48px.

## Safety

- Every SVG passes an allow-list at build time (`build/build.mjs`): plain shapes and presentation
  attributes only, no scripts, links, styles or event handlers. `npm run check` runs its self-test.
- With reduced motion turned on, nothing animates.
- Only `transform` and `stroke-dashoffset` animate, so nothing around an icon moves.
- Copied icons carry `aria-hidden="true"` and `focusable="false"`. Label the button, not the icon.

## Files

- `popconui.css`: the hop and the part motions
- `icons.js`: the 200 popcon originals (`groups`, `icons`, `icon(name, { size, stroke })`)
- `build/build.mjs`: builds `dist/icons.json` and the React and Vue components from the originals plus Tabler Icons, through the sanitizer
- `index.html`: the site

`npm run build` regenerates everything in `dist/`.

## Adding an icon

Draw it on a 24×24 grid with a 1.75 stroke, add it to `icons.js`, and give the part that should
move `class="pc pc-<motion>"`. The motions are listed at the bottom of `popconui.css`.

## Credits

Includes [Tabler Icons](https://tabler.io/icons) by Paweł Kuna, MIT licensed. See `THIRD_PARTY_LICENSES`.
