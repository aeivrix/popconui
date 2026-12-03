# popconui

144 outline icons that hop when you hover them. Free and MIT licensed.

Browse and copy them at **https://aeivrix.github.io/popconui**.

Each icon jumps, lands with a squash that ripples through it, then settles (0.7s).
Some icons also have a part with its own motion: the bin lid lifts, the bell swings, the gear turns.
It is all CSS. There is no JavaScript to load.

## Use

1. Add the stylesheet:

   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/aeivrix/popconui@main/popconui.css">
   ```

2. Copy an icon from the site and wrap it in `<span class="pop">` inside a link or button:

   ```html
   <a href="/projects">
     <span class="pop"><svg …></svg></span>
     Projects
   </a>
   ```

It plays when the closest `a`, `button`, `label`, `summary` or `[role=button]` is hovered or
keyboard-focused. For anything else, add `data-pop-trigger` to it. To play it from code, add the
class `pop-play`. With reduced motion turned on, nothing moves.

To make the jump bigger on large icons, set `--pop-lift` on a parent (`1` is 1.75px).

Icons read best from 16px to 48px.

## Files

- `popconui.css`: the hop and the part motions
- `icons.js`: every icon's SVG markup, grouped by category (`groups`, `icons`), plus `icon(name, { size, stroke })` to build a full `<svg>`
- `index.html`: the gallery site

## Adding an icon

Draw it on a 24×24 grid with a 1.75 stroke, add it to `icons.js`, and give the part that should move
`class="pc pc-<motion>"`. The motions are listed at the bottom of `popconui.css`.

